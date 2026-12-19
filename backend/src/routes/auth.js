const express = require('express');
const { z } = require('zod');
const { query } = require('../config/db');
const { env } = require('../config/env');
const auth = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');
const googleAuthService = require('../services/googleAuthService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// Helper to extract a cookie value from headers
function getCookie(req, name) {
  const cookieHeader = req.headers?.cookie;
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const rbac = require('../middleware/rbac');
const { checkOwnership } = require('../middleware/ownership');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long'),
  email: z.string().email('A valid email address is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  role: z.string().optional(),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      const issue = parseResult.error.issues[0];
      return errorResponse(res, issue.message, 'VALIDATION_ERROR', parseResult.error.format(), 400);
    }

    const { name, email, password } = parseResult.data;
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    const authResult = await authService.registerCustomer({ name, email, password }, meta);

    return res.status(201).json({
      success: true,
      token: authResult.token,
      refreshToken: authResult.refreshToken,
      user: authResult.user,
      data: authResult,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, err.message, err.code, err.details, err.statusCode);
    }
    console.error('Registration error:', err);
    return errorResponse(res, err.message, 'REGISTRATION_ERROR', {}, 500);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required', 'VALIDATION_ERROR', {}, 400);
    }

    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    const authResult = await authService.loginUser({ email, password }, meta);

    return res.status(200).json({
      success: true,
      token: authResult.token,
      refreshToken: authResult.refreshToken,
      user: authResult.user,
      data: authResult,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, err.message, err.code, err.details, err.statusCode);
    }
    console.error('Login error:', err);
    return errorResponse(res, err.message, 'LOGIN_ERROR', {}, 500);
  }
});

// POST /api/auth/refresh
router.post(
  '/refresh',
  validateRequest({ body: refreshSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.refreshSession(req.body.refreshToken);
    return successResponse(res, result);
  })
);

// Diagnostic test-only RBAC routes — never mount in production
if (env.NODE_ENV !== 'production') {
  // GET /api/auth/admin-only (Role verification test endpoint)
  router.get('/admin-only', auth, rbac('admin'), (req, res) => {
    return res.status(200).json({
      success: true,
      message: 'Welcome Admin',
      data: { message: 'Welcome Admin', user: req.user },
    });
  });

  // GET /api/auth/customer-resource/:customerId (Customer resource access and ownership test)
  router.get('/customer-resource/:customerId', auth, checkOwnership('customerId'), (req, res) => {
    return res.status(200).json({
      success: true,
      message: 'Resource accessed successfully',
      data: {
        message: 'Resource accessed successfully',
        customerId: req.params.customerId,
        viewerId: req.user.userId,
      },
    });
  });
}

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, email, role, avatar_url, auth_provider, created_at FROM users WHERE id = $1`,
      [req.user.userId]
    );

    if (result.rowCount === 0) {
      return errorResponse(res, 'User not found', 'NOT_FOUND', {}, 404);
    }

    const user = result.rows[0];
    const userPayload = {
      id: Number(user.id),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar_url: user.avatar_url || null,
      auth_provider: user.auth_provider || 'local',
    };

    return res.status(200).json({
      success: true,
      id: userPayload.id,
      name: userPayload.name,
      email: userPayload.email,
      role: userPayload.role,
      user: userPayload,
      data: { user: userPayload, ...userPayload },
    });
  } catch (err) {
    console.error('Error loading /api/auth/me:', err);
    return errorResponse(res, 'Failed to load user profile', 'INTERNAL_SERVER_ERROR', undefined, 500);
  }
});

// ============================================================================
// GOOGLE OAUTH 2.0 ENDPOINTS
// ============================================================================

// GET /api/auth/google/status (Check if OAuth is configured)
router.get('/google/status', (req, res) => {
  return res.status(200).json({
    success: true,
    configured: googleAuthService.isGoogleOAuthConfigured(),
    callbackUrl: env.GOOGLE_CALLBACK_URL,
    clientIdConfigured: Boolean(env.GOOGLE_CLIENT_ID),
  });
});

// GET /api/auth/google (Initiate Google OAuth 2.0 Authorization Code Flow)
router.get('/google', (req, res) => {
  try {
    const returnTo = req.query.returnTo || '/dashboard';
    const action = req.query.action || 'login';

    const { url, nonce } = googleAuthService.getGoogleAuthUrl({ returnTo, action });

    // Set secure HttpOnly cookie containing nonce for CSRF state verification
    res.setHeader(
      'Set-Cookie',
      `orderwise_oauth_state=${encodeURIComponent(nonce)}; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=900${
        env.NODE_ENV === 'production' ? '; Secure' : ''
      }`
    );

    // If client requested JSON response (e.g. AJAX preflight), return URL in payload
    if (req.xhr || req.headers.accept?.includes('application/json') || req.query.format === 'json') {
      return res.status(200).json({
        success: true,
        url,
      });
    }

    return res.redirect(url);
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, err.message, err.code, err.details, err.statusCode);
    }
    return errorResponse(res, err.message || 'Failed to initiate Google OAuth', 'OAUTH_INIT_ERROR', {}, 500);
  }
});

// GET /api/auth/google/callback (Google OAuth 2.0 Authorization Code Callback)
router.get('/google/callback', async (req, res) => {
  const frontendUrl = env.FRONTEND_URL || 'http://localhost:5173';

  // 1. Check for cancellation or errors returned from Google
  if (req.query.error) {
    const errorParam = req.query.error;
    const isCancelled = errorParam === 'access_denied';
    const errorCode = isCancelled ? 'oauth_cancelled' : 'google_oauth_denied';
    const errorMsg = isCancelled
      ? 'Google sign-in was cancelled by the user.'
      : `Google authorization failed: ${errorParam}`;

    return res.redirect(
      `${frontendUrl}/login?error=${encodeURIComponent(errorCode)}&message=${encodeURIComponent(errorMsg)}`
    );
  }

  // 2. Validate code and state parameters
  const { code, state } = req.query;
  if (!code || !state) {
    return res.redirect(
      `${frontendUrl}/login?error=missing_oauth_params&message=${encodeURIComponent('Missing authorization code or state parameter.')}`
    );
  }

  try {
    const cookieNonce = getCookie(req, 'orderwise_oauth_state');
    const decodedState = googleAuthService.verifyOAuthState(state, cookieNonce);

    // Clear state cookie
    res.setHeader(
      'Set-Cookie',
      'orderwise_oauth_state=; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=0'
    );

    // 3. Exchange authorization code for Google access token
    const tokenData = await googleAuthService.exchangeCodeForTokens(code);

    // 4. Fetch verified user profile from Google OpenID endpoint
    const profile = await googleAuthService.fetchGoogleUserProfile(tokenData.access_token);

    // 5. Authenticate, link, or register user in OrderWise database
    const reqMeta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    const authResult = await googleAuthService.authenticateGoogleUser(profile, reqMeta);

    // 6. Redirect to frontend using URL fragment (#...) so tokens are not sent to server logs or Referer headers
    const targetDestination = decodedState.returnTo || '/dashboard';
    const fragmentParams = new URLSearchParams({
      token: authResult.token,
      refreshToken: authResult.refreshToken,
      role: authResult.user.role,
      name: authResult.user.name,
      email: authResult.user.email,
      returnTo: targetDestination,
    });
    if (authResult.isNewUser) fragmentParams.set('isNew', 'true');
    if (authResult.isLinked) fragmentParams.set('isLinked', 'true');

    return res.redirect(`${frontendUrl}/auth/callback#${fragmentParams.toString()}`);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    const errorCode = err.code || 'oauth_failed';
    const errorMsg = err.message || 'Google authentication failed';

    return res.redirect(
      `${frontendUrl}/login?error=${encodeURIComponent(errorCode)}&message=${encodeURIComponent(errorMsg)}`
    );
  }
});

// POST /api/auth/google/token (Programmatic code exchange for headless or test environments)
router.post('/google/token', async (req, res) => {
  const { code, state } = req.body;

  if (!code || !state) {
    return errorResponse(res, 'Authorization code and state are required', 'VALIDATION_ERROR', {}, 400);
  }

  try {
    const cookieNonce = getCookie(req, 'orderwise_oauth_state');
    googleAuthService.verifyOAuthState(state, cookieNonce);

    const tokenData = await googleAuthService.exchangeCodeForTokens(code);
    const profile = await googleAuthService.fetchGoogleUserProfile(tokenData.access_token);
    const reqMeta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    const authResult = await googleAuthService.authenticateGoogleUser(profile, reqMeta);

    return res.status(200).json({
      success: true,
      token: authResult.token,
      refreshToken: authResult.refreshToken,
      user: authResult.user,
      isNewUser: authResult.isNewUser,
      isLinked: authResult.isLinked,
    });
  } catch (err) {
    if (err.statusCode) {
      return errorResponse(res, err.message, err.code, err.details, err.statusCode);
    }
    return errorResponse(res, err.message || 'Failed to exchange Google token', 'OAUTH_ERROR', {}, 500);
  }
});

module.exports = router;
