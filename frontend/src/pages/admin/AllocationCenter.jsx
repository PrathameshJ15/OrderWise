import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  Play,
  RefreshCw,
  AlertTriangle,
  History,
  Download,
  Hash,
  Layers,
  Filter,
  Sparkles,
} from 'lucide-react';
import apiClient from '../../api/client';
import StatusPill from '../../components/ui/StatusPill';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import AllocationDistributionVisual from '../../components/3d/AllocationDistributionVisual';

export default function AllocationCenter() {
  const [runs, setRuns] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  const [runResults, setRunResults] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [error, setError] = useState(null);

  // Run Execution Panel State
  const [runModalOpen, setRunModalOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState('all');
  const [dryRun, setDryRun] = useState(false);
  const [notes, setNotes] = useState('');
  const [executing, setExecuting] = useState(false);

  // Controlled Reallocation State (Phase 19)
  const [opportunities, setOpportunities] = useState([]);
  const [reallocationModalOpen, setReallocationModalOpen] = useState(false);
  const [reallocationPreview, setReallocationPreview] = useState(null);
  const [reallocationLoading, setReallocationLoading] = useState(false);
  const [applyingReallocation, setApplyingReallocation] = useState(false);
  const [reallocationSuccessMsg, setReallocationSuccessMsg] = useState(null);

  // Results Filter & View Mode
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('table'); // '3d' | 'table'
  const [selectedDecision, setSelectedDecision] = useState(null);

  const fetchOpportunities = useCallback(async () => {
    try {
      const res = await apiClient.get('/allocation/reallocation/opportunities');
      setOpportunities(res.data?.data?.opportunities || res.data?.opportunities || []);
    } catch {
      // Non-fatal
    }
  }, []);

  const fetchCatalogAndHistory = useCallback(async () => {
    setLoadingHistory(true);
    setError(null);
    try {
      const [prodRes, runsRes] = await Promise.all([
        apiClient.get('/products?active=true'),
        apiClient.get('/allocation/runs'),
      ]);
      setProducts(prodRes.data || []);
      const runList = runsRes.data || [];
      setRuns(runList);

      if (runList.length > 0) {
        loadRunDetails(runList[0].id);
      }
      fetchOpportunities();
    } catch (err) {
      setError(err?.error?.message || err?.message || 'Failed to initialize Allocation Center.');
    } finally {
      setLoadingHistory(false);
    }
  }, [fetchOpportunities]);

  useEffect(() => {
    fetchCatalogAndHistory();
  }, [fetchCatalogAndHistory]);

  const loadRunDetails = async (runId) => {
    setLoadingResults(true);
    setError(null);
    try {
      const res = await apiClient.get(`/allocation/runs/${runId}`);
      setSelectedRun(res.data.run);
      setRunResults(res.data.results || []);
    } catch (_err) {
      setError('Failed to fetch allocation run results.');
    } finally {
      setLoadingResults(false);
    }
  };

  const handleExecuteAllocation = async () => {
    setExecuting(true);
    setError(null);
    try {
      const res = await apiClient.post('/allocation/run', {
        product_ids: selectedProductIds === 'all' ? 'all' : selectedProductIds,
        dry_run: dryRun,
        notes: notes.trim() || undefined,
      });

      const outcome = res?.data ?? res;
      setRunModalOpen(false);

      if (dryRun) {
        const rawResults = outcome?.results || outcome?.runResults || [];
        setSelectedRun({
          id: 'DRY-RUN',
          status: 'simulated',
          input_hash: outcome?.input_hash || outcome?.inputHash || 'simulated',
          notes: notes.trim() || 'Dry Run Simulation (No database records modified)',
          summary: outcome?.summary || {
            total_items_processed: rawResults.length,
            fulfilled: rawResults.filter((r) => r.status === 'fulfilled').length,
            partially_fulfilled: rawResults.filter((r) => r.status === 'partially_fulfilled').length,
            deferred: rawResults.filter((r) => r.status === 'deferred').length,
          },
          created_at: new Date().toISOString(),
        });
        setRunResults(rawResults);
      } else {
        await fetchCatalogAndHistory();
        const runId = outcome?.run_id || outcome?.run?.id || outcome?.id;
        if (runId) {
          await loadRunDetails(runId);
        }
      }
    } catch (err) {
      setError(err?.error?.message || err?.message || 'Allocation execution failed.');
    } finally {
      setExecuting(false);
    }
  };

  const handleExportCSV = () => {
    if (!runResults || runResults.length === 0) return;
    const headers = ['Order ID', 'Product', 'Requested', 'Allocated', 'Status', 'Priority', 'Explanation'];
    const rows = runResults.map((r) => [
      r.order_id,
      `"${r.product_name || ''}"`,
      r.requested_quantity,
      r.allocated_quantity,
      r.status,
      r.approved_priority || 'MEDIUM',
      `"${(r.explanation || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `allocation-run-${selectedRun?.id || 'export'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreviewReallocation = async () => {
    setReallocationLoading(true);
    setError(null);
    try {
      const res = await apiClient.post('/allocation/reallocation/preview', { product_ids: 'all' });
      setReallocationPreview(res.data?.data || res.data);
      setReallocationModalOpen(true);
    } catch (err) {
      setError(err?.error?.message || err?.message || 'Failed to generate reallocation preview.');
    } finally {
      setReallocationLoading(false);
    }
  };

  const handleApplyReallocation = async () => {
    if (!reallocationPreview) return;
    setApplyingReallocation(true);
    setError(null);
    try {
      const res = await apiClient.post('/allocation/reallocation/apply', {
        product_ids: 'all',
        proposal_id: reallocationPreview.proposal_id,
        reason: 'Approved controlled automated reallocation following stock availability check',
      });
      setReallocationSuccessMsg('Controlled reallocation approved and committed to live inventory!');
      setReallocationModalOpen(false);
      await fetchCatalogAndHistory();
      if (res.data?.run?.id) {
        await loadRunDetails(res.data.run.id);
      }
    } catch (err) {
      setError(err?.error?.message || err?.message || 'Failed to apply controlled reallocation.');
    } finally {
      setApplyingReallocation(false);
    }
  };

  const filteredResults = runResults.filter((r) => {
    if (statusFilter === 'all') return true;
    return r.status === statusFilter;
  });

  return (
    <div className="space-y-6 font-sans py-2">
      {/* Clean Page Header (No excessive bordered box) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <div className="inline-flex items-center space-x-2 text-[12px] font-mono text-ac font-semibold tracking-wider uppercase mb-1">
            <Cpu className="h-3.5 w-3.5" />
            <span>Deterministic allocation engine</span>
          </div>
          <h1 className="font-display text-[34px] font-bold tracking-tight text-t">
            Allocation Center
          </h1>
          <p className="text-[14px] text-t2 font-sans mt-0.5">
            Execute deterministic multi-tier order allocations across competing customer demand queues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <Link
            to="/admin/ai"
            className="btn-secondary min-h-[44px] px-4 text-[14px] flex items-center space-x-1.5"
          >
            <Sparkles className="h-4 w-4 text-ac" />
            <span>AI Priorities</span>
          </Link>
          <Link
            to="/admin/impact"
            className="btn-secondary min-h-[44px] px-4 text-[14px] flex items-center space-x-1.5"
          >
            <Layers className="h-4 w-4 text-ac" />
            <span>Impact Analyzer</span>
          </Link>
          <button
            onClick={() => setRunModalOpen(true)}
            aria-label="Run Engine"
            className="btn-primary space-x-2 shadow-[0_6px_24px_rgba(229,9,20,0.4)]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Run Engine</span>
          </button>
        </div>
      </div>

      {reallocationSuccessMsg && (
        <div className="p-4 rounded-card border border-ok/40 bg-ok/10 text-ok text-[13px] flex items-center justify-between">
          <span>{reallocationSuccessMsg}</span>
          <button onClick={() => setReallocationSuccessMsg(null)} className="underline hover:text-t text-[12px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Controlled Reallocation Opportunity Banner */}
      <div className="card-base p-4 border border-bd bg-s2/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-ac/15 text-ac flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[14px] font-bold text-t">Controlled Reallocation</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-pill bg-ok/15 text-ok border border-ok/30">
                Ready
              </span>
            </div>
            <p className="text-[13px] text-t2 mt-0.5">
              Analyze deferred orders against available stock with zero-mutation preview.
            </p>
          </div>
        </div>

        <button
          onClick={handlePreviewReallocation}
          disabled={reallocationLoading}
          className="btn-secondary min-h-[38px] px-4 text-[13px] whitespace-nowrap self-start md:self-auto flex items-center space-x-2"
        >
          {reallocationLoading ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-ac" />
          )}
          <span>Preview Reallocation</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-card border border-no/30 bg-no/10 text-no text-[13px] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="underline hover:text-t text-[12px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Latest Run Metric Card */}
      {selectedRun && (
        <div className="card-base space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-bd pb-3">
            <div>
              <span className="text-[12px] font-mono font-medium text-ac block">
                Active inspection run
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="text-[20px] font-bold text-t">
                  Run #{selectedRun.id}
                </span>
                <span className="text-[12px] font-mono px-2.5 py-0.5 rounded-pill bg-s2 border border-bd text-t2">
                  {new Date(selectedRun.created_at).toLocaleString()}
                </span>
                {selectedRun.input_hash && (
                  <span className="text-[12px] font-mono px-2.5 py-0.5 rounded-pill border border-ac/30 text-t bg-ac/10 flex items-center space-x-1">
                    <Hash className="h-3 w-3 text-ac" />
                    <span>{selectedRun.input_hash.slice(0, 10)}...</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportCSV}
                className="btn-secondary min-h-[38px] px-4 text-[13px] flex items-center space-x-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 rounded-card bg-s2 border border-bd">
              <span className="text-[13px] font-sans font-medium text-t2 block">
                Total Evaluated
              </span>
              <span className="text-[34px] font-display font-bold text-t block my-0.5">
                {runResults.length}
              </span>
              <span className="text-[12px] font-sans text-t2/80">Order items</span>
            </div>

            <div className="p-4 rounded-card bg-s2 border border-ok/30">
              <span className="text-[13px] font-sans font-medium text-ok block">
                Fulfilled
              </span>
              <span className="text-[34px] font-display font-bold text-ok block my-0.5">
                {runResults.filter((r) => r.status === 'fulfilled').length}
              </span>
              <span className="text-[12px] font-sans text-ok/80">100% satisfied</span>
            </div>

            <div className="p-4 rounded-card bg-s2 border border-wa/30">
              <span className="text-[13px] font-sans font-medium text-wa block">
                Partially Fulfilled
              </span>
              <span className="text-[34px] font-display font-bold text-wa block my-0.5">
                {runResults.filter((r) => r.status === 'partially_fulfilled').length}
              </span>
              <span className="text-[12px] font-sans text-wa/80">Minimum met</span>
            </div>

            <div className="p-4 rounded-card bg-s2 border border-no/30">
              <span className="text-[13px] font-sans font-medium text-no block">
                Deferred
              </span>
              <span className="text-[34px] font-display font-bold text-no block my-0.5">
                {runResults.filter((r) => r.status === 'deferred').length}
              </span>
              <span className="text-[12px] font-sans text-no/80">0 units allocated</span>
            </div>
          </div>
        </div>
      )}

      {/* Results Matrix Table Card */}
      <div className="card-base space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-bd pb-4">
          <div className="flex items-center space-x-2">
            <Layers className="h-4 w-4 text-ac" />
            <h2 className="text-[20px] font-display font-bold text-t">
              Allocation decisions &amp; explanations ({filteredResults.length})
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            {/* View Mode Switcher: 3D View vs Table View */}
            <div className="flex items-center space-x-1 border border-bd rounded-pill bg-s2 p-1 text-xs self-start sm:self-auto" role="tablist" aria-label="Allocation visualization mode">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '3d'}
                onClick={() => setViewMode('3d')}
                className={`px-3.5 py-1.5 min-h-[36px] rounded-pill font-sans text-[12px] font-medium transition-colors whitespace-nowrap touch-tap ${
                  viewMode === '3d'
                    ? 'bg-ac text-white shadow-sm'
                    : 'text-t2 hover:text-t'
                }`}
              >
                3D View
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`px-3.5 py-1.5 min-h-[36px] rounded-pill font-sans text-[12px] font-medium transition-colors whitespace-nowrap touch-tap ${
                  viewMode === 'table'
                    ? 'bg-ac text-white shadow-sm'
                    : 'text-t2 hover:text-t'
                }`}
              >
                Table View
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-1 border border-bd rounded-pill bg-s2 p-1 text-xs overflow-x-auto touch-scroll max-w-full">
              <Filter className="h-3.5 w-3.5 text-t2 ml-2 shrink-0" />
              {['all', 'fulfilled', 'partially_fulfilled', 'deferred'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-pill font-sans text-[12px] font-medium transition-colors whitespace-nowrap touch-tap ${
                    statusFilter === st
                      ? 'bg-ac text-white'
                      : 'text-t2 hover:text-t'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loadingResults ? (
          <div className="p-12 text-center text-t2 flex items-center justify-center space-x-2">
            <RefreshCw className="h-5 w-5 animate-spin text-ac" />
            <span className="font-mono text-[12px]">Loading run decision log...</span>
          </div>
        ) : viewMode === '3d' ? (
          <AllocationDistributionVisual
            results={filteredResults}
            products={products}
            selectedRun={selectedRun}
          />
        ) : filteredResults.length === 0 ? (
          <div className="p-12 text-center text-t2 font-sans text-[14px]">
            No allocation decisions match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto mobile-cards-wrap">
            <table className="w-full text-left text-sm border-collapse mobile-cards-table">
              <thead>
                <tr className="border-b border-bd bg-s2/60 text-t2 font-sans font-medium text-[12px] uppercase tracking-wider">
                  <th className="py-3 px-3">Order #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Product</th>
                  <th className="py-3 px-3 text-center">Priority</th>
                  <th className="py-3 px-3 text-right">Requested</th>
                  <th className="py-3 px-3 text-right">Allocated</th>
                  <th className="py-3 px-3 text-right">Available Stock</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4">Deterministic Explanation</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bd/60">
                {filteredResults.map((res) => (
                  <tr key={res.id || `${res.order_id}-${res.product_id}`} className="hover:bg-s2/50 transition-colors">
                    <td data-label="Order" className="py-3.5 px-3 font-bold text-t font-mono text-[13px]">
                      #{res.order_id}
                    </td>
                    <td data-label="Customer" className="py-3.5 px-3 text-t">
                      {res.customer_name || 'Customer'}
                    </td>
                    <td data-label="Product" className="py-3.5 px-3">
                      <span className="font-semibold text-t">{res.product_name}</span>
                    </td>
                    <td data-label="Priority" className="py-3.5 px-3 text-center">
                      <Badge priority={res.approved_priority || 'MEDIUM'} />
                    </td>
                    <td data-label="Requested" className="py-3.5 px-3 text-right font-mono text-t">
                      {res.requested_quantity}
                    </td>
                    <td data-label="Allocated" className="py-3.5 px-3 text-right font-mono font-bold text-ac">
                      {res.allocated_quantity}
                    </td>
                    <td data-label="Stock" className="py-3.5 px-3 text-right font-mono text-t2">
                      {res.explanation?.stock_at_allocation ?? res.available_quantity ?? '—'}
                    </td>
                    <td data-label="Status" className="py-3.5 px-3 text-center">
                      <StatusPill status={res.status} />
                    </td>
                    <td data-label="Reason" className="py-3.5 px-4 text-t2 text-[13px] max-w-sm truncate leading-relaxed">
                      {typeof res.explanation === 'object' && res.explanation !== null
                        ? res.explanation.reason || JSON.stringify(res.explanation)
                        : (res.explanation || '—')}
                    </td>
                    <td data-label="" className="py-3.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedDecision(res)}
                        className="btn-header px-3 py-1.5 min-h-[40px] md:min-h-0 text-[12px] font-sans hover:text-ac inline-flex items-center space-x-1 touch-tap"
                      >
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Past Run History */}
      <div className="card-base space-y-4">
        <div className="flex items-center space-x-2 border-b border-bd pb-4">
          <History className="h-4 w-4 text-ac" />
          <h2 className="text-[20px] font-display font-bold text-t">
            Past allocation runs ({runs.length})
          </h2>
        </div>

        {loadingHistory ? (
          <div className="p-8 text-center text-t2 font-mono text-[12px]">Loading history...</div>
        ) : runs.length === 0 ? (
          <div className="p-8 text-center text-t2 text-[14px]">
            No allocation runs recorded yet. Click &ldquo;Run Engine&rdquo; to execute the first run.
          </div>
        ) : (
          <div className="overflow-x-auto mobile-cards-wrap">
            <table className="w-full text-left text-sm border-collapse mobile-cards-table">
              <thead>
                <tr className="border-b border-bd bg-s2/60 text-t2 font-sans font-medium text-[12px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Run ID</th>
                  <th className="py-2.5 px-3">Execution Time</th>
                  <th className="py-2.5 px-3">Initiated By</th>
                  <th className="py-2.5 px-3">Input Hash</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-4 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bd/50">
                {runs.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => loadRunDetails(r.id)}
                    className={`hover:bg-s2/60 cursor-pointer transition-colors ${
                      selectedRun?.id === r.id ? 'bg-s2' : ''
                    }`}
                  >
                    <td data-label="Run" className="py-3.5 px-3 font-mono font-bold text-t">
                      #{r.id}
                    </td>
                    <td data-label="Executed" className="py-3.5 px-3 text-t2 font-mono text-[12px]">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td data-label="By" className="py-3.5 px-3 text-t">
                      {r.initiated_by_name || 'Administrator'}
                    </td>
                    <td data-label="Hash" className="py-3.5 px-3 text-t2 font-mono text-[12px]">
                      {r.input_hash ? r.input_hash.slice(0, 16) : '—'}
                    </td>
                    <td data-label="Status" className="py-3.5 px-3 text-center">
                      <span className="text-[12px] font-mono font-medium px-2.5 py-0.5 rounded-pill border border-ok/30 text-ok bg-ok/10">
                        {r.status || 'completed'}
                      </span>
                    </td>
                    <td data-label="" className="py-3.5 px-4 text-right">
                      <span className="text-t hover:text-ac text-[12px] font-mono font-medium transition-colors">
                        View &rarr;
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Run Confirmation & Config Modal */}
      <Modal
        isOpen={runModalOpen}
        onClose={() => setRunModalOpen(false)}
        title="Execute Order Allocation Engine"
      >
        <div className="space-y-4 text-sm font-sans">
          <div className="p-3.5 rounded-card bg-s2 border border-bd text-t2 space-y-1">
            <span className="font-semibold text-t block text-[13px]">
              Allocation Rules &amp; Consistency
            </span>
            <p className="text-[12.5px] leading-relaxed">
              Orders are allocated by priority tier, delivery commitment date, and order timestamp. Stock reservations are committed in an atomic database transaction.
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-sans font-medium text-t2 mb-1.5">
              Product Scope
            </label>
            <select
              value={selectedProductIds}
              onChange={(e) => setSelectedProductIds(e.target.value)}
              className="w-full bg-s2 border border-bd rounded-pill px-4 py-2.5 text-t focus:border-ac focus:outline-none font-sans text-[14px]"
            >
              <option value="all">All Active Catalog Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  Only {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-sans font-medium text-t2 mb-1.5">
              Audit Notes
            </label>
            <input
              type="text"
              placeholder="e.g. Scheduled morning allocation batch run"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-s2 border border-bd rounded-pill px-4 py-2.5 text-t placeholder-t2/50 focus:border-ac focus:outline-none font-sans text-[14px]"
            />
          </div>

          <div className="p-4 rounded-card bg-s2 border border-bd flex items-center justify-between">
            <div>
              <span className="font-semibold text-t block">Dry-Run Simulation Mode</span>
              <span className="text-[12px] text-t2">
                Compute allocations without modifying database reservations
              </span>
            </div>
            <input
              type="checkbox"
              checked={dryRun}
              onChange={(e) => setDryRun(e.target.checked)}
              className="accent-ac h-4 w-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-bd">
            <button
              onClick={() => setRunModalOpen(false)}
              className="btn-secondary min-h-[40px] px-4 text-[13px]"
            >
              Cancel
            </button>
            <button
              onClick={handleExecuteAllocation}
              disabled={executing}
              aria-label="Execute Allocation"
              className="btn-primary min-h-[40px] px-5 text-[13px] disabled:opacity-50"
            >
              {executing ? 'Executing Run...' : dryRun ? 'Run Dry Simulation' : 'Execute Allocation'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Controlled Reallocation Preview Modal (Phase 19) */}
      <Modal
        isOpen={reallocationModalOpen}
        onClose={() => setReallocationModalOpen(false)}
        title="Controlled Reallocation Simulation Preview"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-card bg-wa/10 border border-wa/40 text-wa text-[13px] space-y-1">
            <div className="font-semibold flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-wa shrink-0" />
              <span>AWAITING AUTHORIZED HUMAN APPROVAL</span>
            </div>
            <p className="text-[12px] text-wa/90">
              Live database has NOT been modified. This simulation computes deterministic fulfillment outcomes for eligible waiting orders. Explicit approval is required to commit.
            </p>
          </div>

          {reallocationPreview && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-card bg-s2 border border-bd">
                  <div className="text-[11px] font-mono text-t2">Items Evaluated</div>
                  <div className="text-[20px] font-bold text-t mt-1">
                    {reallocationPreview.summary?.total_order_items_considered || 0}
                  </div>
                </div>
                <div className="p-3 rounded-card bg-s2 border border-bd">
                  <div className="text-[11px] font-mono text-ok">Proposed Fulfilled</div>
                  <div className="text-[20px] font-bold text-ok mt-1">
                    {reallocationPreview.summary?.proposed_fulfilled || 0}
                  </div>
                </div>
                <div className="p-3 rounded-card bg-s2 border border-bd">
                  <div className="text-[11px] font-mono text-wa">Proposed Partial</div>
                  <div className="text-[20px] font-bold text-wa mt-1">
                    {reallocationPreview.summary?.proposed_partially_fulfilled || 0}
                  </div>
                </div>
                <div className="p-3 rounded-card bg-s2 border border-bd">
                  <div className="text-[11px] font-mono text-no">Still Deferred</div>
                  <div className="text-[20px] font-bold text-no mt-1">
                    {reallocationPreview.summary?.proposed_deferred || 0}
                  </div>
                </div>
              </div>

              <div className="border border-bd rounded-card overflow-hidden">
                <div className="p-3 bg-s2 border-b border-bd text-[13px] font-semibold text-t">
                  Affected Customer Orders & Proposed Allocations
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-bd text-[12px]">
                  {reallocationPreview.affected_orders?.map((ord, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-t">Order #{ord.order_id} • {ord.customer_name || 'Customer'}</div>
                        <div className="text-t2 text-[11px] font-mono">{ord.sku} - {ord.product_name}</div>
                      </div>
                      <div className="text-right">
                        <StatusPill status={ord.proposed_status} />
                        <div className="text-[11px] font-mono text-t2 mt-0.5">
                          Allocating: {ord.proposed_allocated_quantity} of {ord.requested_quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-bd">
                <button
                  type="button"
                  onClick={() => setReallocationModalOpen(false)}
                  className="btn-secondary px-5 py-2.5 text-[13px]"
                >
                  Discard Preview
                </button>
                <button
                  type="button"
                  onClick={handleApplyReallocation}
                  disabled={applyingReallocation}
                  className="btn-primary px-6 py-2.5 text-[13px] flex items-center space-x-2"
                >
                  {applyingReallocation ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>Approve & Apply Live Reallocation</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Decision Review & Progressive Disclosure Modal */}
      <Modal
        isOpen={Boolean(selectedDecision)}
        onClose={() => setSelectedDecision(null)}
        title={`Allocation Decision Review — Order #${selectedDecision?.order_id}`}
      >
        {selectedDecision && (
          <div className="space-y-4 text-sm font-sans">
            <div className="p-3.5 rounded-card bg-s2 border border-bd flex items-center justify-between">
              <div>
                <span className="font-bold text-t block text-[15px]">{selectedDecision.product_name}</span>
                <span className="text-[12px] text-t2 font-mono">{selectedDecision.customer_name || 'Customer'}</span>
              </div>
              <StatusPill status={selectedDecision.status} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-s2 rounded-card border border-bd">
                <span className="text-[11px] font-mono text-t2 block">Requested</span>
                <span className="text-xl font-bold font-mono text-t mt-1 block">{selectedDecision.requested_quantity}</span>
              </div>
              <div className="p-3 bg-s2 rounded-card border border-bd">
                <span className="text-[11px] font-mono text-t2 block">Allocated</span>
                <span className="text-xl font-bold font-mono text-ac mt-1 block">{selectedDecision.allocated_quantity}</span>
              </div>
              <div className="p-3 bg-s2 rounded-card border border-bd">
                <span className="text-[11px] font-mono text-t2 block">Stock At Run</span>
                <span className="text-xl font-bold font-mono text-t mt-1 block">
                  {selectedDecision.explanation?.stock_at_allocation ?? '—'}
                </span>
              </div>
              <div className="p-3 bg-s2 rounded-card border border-bd">
                <span className="text-[11px] font-mono text-t2 block">Priority</span>
                <div className="mt-1 flex justify-center">
                  <Badge priority={selectedDecision.approved_priority || 'MEDIUM'} />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-card bg-s2 border border-bd space-y-2">
              <span className="text-[12px] font-mono font-semibold text-t block uppercase tracking-wider">
                Deterministic Explanation
              </span>
              <p className="text-[13px] text-t2 leading-relaxed">
                {typeof selectedDecision.explanation === 'object' && selectedDecision.explanation !== null
                  ? selectedDecision.explanation.reason || JSON.stringify(selectedDecision.explanation)
                  : (selectedDecision.explanation || 'Evaluated in deterministic priority sequence.')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[12px] font-mono text-t2">
              <div className="p-2.5 rounded bg-s2/60 border border-bd">
                Partial Delivery Allowed: <strong className="text-t">{selectedDecision.explanation?.partial_delivery_allowed ? 'Yes' : 'No'}</strong>
              </div>
              <div className="p-2.5 rounded bg-s2/60 border border-bd">
                Min Threshold: <strong className="text-t">{selectedDecision.explanation?.minimum_acceptable_quantity ?? '—'}</strong>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDecision(null)}
                className="btn-secondary px-4 py-2 text-[13px]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
