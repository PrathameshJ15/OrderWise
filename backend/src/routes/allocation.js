const express = require('express');
const { z } = require('zod');
const { validateRequest } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const asyncHandler = require('../middleware/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');
const { isDemoFallbackEnabled } = require('../utils/demoFallback');
const allocationEngine = require('../services/allocationEngine');
const { query } = require('../config/db');

const router = express.Router();

// All allocation endpoints require authentication; read & dry-run permit admin and inventory_manager
router.use(authenticate);
router.use(authorize('admin', 'inventory_manager'));

const runAllocationSchema = z.object({
  product_ids: z.union([z.array(z.coerce.number().int().positive()), z.literal('all')]).optional(),
  productIds: z.union([z.array(z.coerce.number().int().positive()), z.literal('all')]).optional(),
  notes: z.string().optional(),
  dry_run: z.boolean().optional(),
  dryRun: z.boolean().optional(),
});

const demoStore = require('../services/demoStore');

// POST /api/allocation/run (Admin commits live; admin & inventory_manager can run dry simulation)
router.post(
  '/run',
  validateRequest({ body: runAllocationSchema }),
  asyncHandler(async (req, res) => {
    const productIds = req.body.product_ids ?? req.body.productIds ?? 'all';
    const dryRun = Boolean(req.body.dry_run ?? req.body.dryRun ?? false);
    const notes = req.body.notes || '';
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };

    // Live database mutation requires admin role
    if (!dryRun && req.user.role !== 'admin') {
      return errorResponse(
        res,
        'Access denied. Only administrators can commit live allocation runs.',
        'FORBIDDEN',
        undefined,
        403
      );
    }

    const eventHub = require('../services/eventHub');

    try {
      const result = await allocationEngine.runAllocationEngine({
        productIds,
        initiatedBy: req.user.userId,
        notes,
        dryRun,
        reqMeta: meta,
      });

      if (!dryRun) {
        // Collect impacted customer IDs from touched orders if available
        const affectedCustomerIds = Array.isArray(result.affectedCustomerIds)
          ? result.affectedCustomerIds
          : [];
        eventHub.broadcastEvent({
          type: 'allocation_completed',
          title: `Allocation Run #${result.run?.id || 'New'} Completed`,
          message: `Allocation completed: ${result.summary?.fulfilled || 0} fulfilled, ${result.summary?.partially_fulfilled || 0} partial, ${result.summary?.deferred || 0} deferred.`,
          data: {
            runId: result.run?.id,
            summary: result.summary,
            dryRun: false,
          },
          targetCustomerIds: affectedCustomerIds,
          targetRoles: ['admin', 'inventory_manager'],
        }).catch(() => {});
      }

      return successResponse(res, result, undefined, 200);
    } catch (_err) {
      if (_err?.statusCode || !isDemoFallbackEnabled()) {
        throw _err;
      }
      console.error('runAllocationEngine error (demo fallback):', _err);
      const outcome = demoStore.runAllocation({ product_ids: productIds, dry_run: dryRun, notes });

      if (!dryRun) {
        eventHub.broadcastEvent({
          type: 'allocation_completed',
          title: `Allocation Run #${outcome.run?.id || 1} Completed`,
          message: `Deterministic inventory allocation run finished. 1 order fulfilled, 2 deferred.`,
          data: {
            runId: outcome.run?.id || 1,
            summary: outcome.summary,
            dryRun: false,
          },
          targetCustomerIds: [3, 4, 5],
          targetRoles: ['admin', 'inventory_manager'],
        }).catch(() => {});
      }

      return successResponse(res, outcome, undefined, 200);
    }
  })
);

// GET /api/allocation/runs (Admin only - List history)
router.get(
  '/runs',
  asyncHandler(async (req, res) => {
    try {
      const page = req.query.page || 1;
      const limit = req.query.limit || 50;
      const status = req.query.status || null;

      const data = await allocationEngine.getAllocationRuns({ page, limit, status });
      return successResponse(
        res,
        data.runs || data,
        data.pagination ? { pagination: data.pagination } : undefined
      );
    } catch (_err) {
      if (!isDemoFallbackEnabled()) throw _err;
      return successResponse(res, demoStore.getRuns());
    }
  })
);

// GET /api/allocation/runs/:id (Admin only - Get run details)
router.get(
  '/runs/:id',
  asyncHandler(async (req, res) => {
    try {
      const runId = req.params.id;
      const data = await allocationEngine.getAllocationRunById(runId);
      return successResponse(res, data);
    } catch (_err) {
      if (_err?.statusCode || !isDemoFallbackEnabled()) throw _err;
      return successResponse(res, demoStore.getRunDetails(req.params.id));
    }
  })
);

// GET /api/allocation/impact/:runId - Compare run against immediately preceding run
router.get(
  '/impact/:runId',
  asyncHandler(async (req, res) => {
    const { runId } = req.params;
    const currentRunId = parseInt(runId, 10);

    const prevRunRes = await query(
      `SELECT id FROM allocation_runs
       WHERE id < $1 AND status = 'completed'
       ORDER BY id DESC
       LIMIT 1`,
      [currentRunId]
    );

    if (prevRunRes.rowCount === 0) {
      return errorResponse(
        res,
        'No previous allocation run found to compare against.',
        'NOT_FOUND',
        {},
        404
      );
    }

    const { compareRuns } = require('../services/impactAnalyzer');
    const previousRunId = prevRunRes.rows[0].id;
    const comparison = await compareRuns(previousRunId, currentRunId);

    return successResponse(res, { impact: comparison });
  })
);

const {
  checkReallocationOpportunities,
  generateReallocationPreview,
  applyControlledReallocation,
} = require('../services/reallocationService');

// GET /api/allocation/reallocation/opportunities (Admin only)
router.get(
  '/reallocation/opportunities',
  asyncHandler(async (req, res) => {
    const rawProductId = req.query.product_id || req.query.productId;
    const productId = rawProductId ? Number(rawProductId) : null;
    const data = await checkReallocationOpportunities({ productId });
    return successResponse(res, data, 'Reallocation opportunities analyzed successfully');
  })
);

// POST /api/allocation/reallocation/preview (Admin only)
router.post(
  '/reallocation/preview',
  asyncHandler(async (req, res) => {
    const productIds = req.body.product_ids ?? req.body.productIds ?? 'all';
    const preview = await generateReallocationPreview({ productIds });
    return successResponse(res, preview, 'Reallocation preview generated (No live modifications)');
  })
);

// POST /api/allocation/reallocation/apply (Admin only)
router.post(
  '/reallocation/apply',
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { product_ids, productIds, reason, proposal_id, proposalId } = req.body;
    const result = await applyControlledReallocation(
      {
        productIds: product_ids ?? productIds ?? 'all',
        reason,
        proposalId: proposal_id ?? proposalId,
      },
      req.user.userId,
      { ip: req.ip, userAgent: req.headers['user-agent'] }
    );
    return successResponse(res, result, 'Controlled reallocation applied successfully', 200);
  })
);

module.exports = router;
