const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { env } = require('../src/config/env');
const { query } = require('../src/config/db');
const googleAuthService = require('../src/services/googleAuthService');

describe('Google OAuth 2.0 Authentication Test Suite', () => {
  beforeEach(() => {
    // Ensure test credentials exist in test runtime
    env.GOOGLE_CLIENT_ID = env.GOOGLE_CLIENT_ID || 'test-google-client-id.apps.googleusercontent.com';
    env.GOOGLE_CLIENT_SECRET = env.GOOGLE_CLIENT_SECRET || 'test-google-client-secret-123456';
  });

  describe('OAuth Configuration & State Security', () => {
    it('returns status showing OAuth is configured and returns callback URL', async () => {
      const res = await request(app).get('/api/auth/google/status');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.configured).toBe(true);
      expect(res.body.callbackUrl).toBeDefined();
    });

    it('generates a valid, signed state token and authorization URL', () => {
      const { url, stateToken, nonce } = googleAuthService.getGoogleAuthUrl({
        returnTo: '/orders',
        action: 'login',
      });

      expect(url).toContain('https://accounts.google.com/o/oauth2/v2/auth');
      expect(url).toContain('client_id=');
      expect(url).toContain('scope=openid+email+profile');
      expect(stateToken).toBeDefined();

      // Verify state token
      const decoded = googleAuthService.verifyOAuthState(stateToken, nonce);
      expect(decoded.nonce).toBe(nonce);
      expect(decoded.returnTo).toBe('/orders');
      expect(decoded.action).toBe('login');
    });

    it('rejects an invalid or tampered state token', () => {
      expect(() => {
        googleAuthService.verifyOAuthState('invalid.jwt.token');
      }).toThrow(/Invalid OAuth state parameter/);
    });

    it('rejects expired state token', () => {
      const expiredToken = jwt.sign(
        { nonce: 'abc', returnTo: '/dashboard' },
        env.JWT_SECRET,
        { expiresIn: '-1s' }
      );

      expect(() => {
        googleAuthService.verifyOAuthState(expiredToken);
      }).toThrow(/OAuth state has expired/);
    });

    it('rejects state token if cookie nonce does not match (CSRF protection)', () => {
      const { stateToken } = googleAuthService.getGoogleAuthUrl();
      expect(() => {
        googleAuthService.verifyOAuthState(stateToken, 'forged-nonce-123');
      }).toThrow(/OAuth state nonce mismatch/);
    });

    it('redirects to Google on GET /api/auth/google without json header', async () => {
      const res = await request(app).get('/api/auth/google');
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain('https://accounts.google.com/o/oauth2/v2/auth');
      expect(res.headers['set-cookie']).toBeDefined();
    });

    it('returns JSON url on GET /api/auth/google with format=json', async () => {
      const res = await request(app).get('/api/auth/google?format=json');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.url).toContain('https://accounts.google.com');
    });
  });

  describe('Google Callback Security & Error Handling', () => {
    it('handles user cancellation (error=access_denied) with clean redirect to login', async () => {
      const res = await request(app).get('/api/auth/google/callback?error=access_denied');
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain('/login?error=oauth_cancelled');
    });

    it('handles missing code or state parameters with clean redirect to login', async () => {
      const res = await request(app).get('/api/auth/google/callback');
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain('/login?error=missing_oauth_params');
    });

    it('handles invalid state parameter with clean redirect to login', async () => {
      const res = await request(app).get('/api/auth/google/callback?code=mock_code&state=fake_state');
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain('/login?error=INVALID_OAUTH_STATE');
    });
  });

  describe('Account Creation, Linking, & Role Enforcement', () => {
    it('creates a new customer user when no matching email or google_id exists', async () => {
      const testEmail = `new_google_user_${Date.now()}@example.com`;
      const testGoogleId = `gid_${Date.now()}_999`;

      const result = await googleAuthService.authenticateGoogleUser({
        googleId: testGoogleId,
        email: testEmail,
        name: 'Jane Google Doe',
        picture: 'https://example.com/avatar.jpg',
      });

      expect(result.isNewUser).toBe(true);
      expect(result.user.email).toBe(testEmail);
      expect(result.user.role).toBe('customer'); // STRICTLY FORCED TO CUSTOMER
      expect(result.user.avatar_url).toBe('https://example.com/avatar.jpg');
      expect(result.token).toBeDefined();

      // Verify token contains correct role and user id
      const decoded = jwt.verify(result.token, env.JWT_SECRET);
      expect(decoded.role).toBe('customer');
      expect(decoded.email).toBe(testEmail);

      // Verify DB record
      const dbCheck = await query('SELECT role, google_id, auth_provider, password_hash FROM users WHERE email = $1', [testEmail]);
      expect(dbCheck.rows[0].role).toBe('customer');
      expect(dbCheck.rows[0].google_id).toBe(testGoogleId);
      expect(dbCheck.rows[0].auth_provider).toBe('google');
      expect(dbCheck.rows[0].password_hash).toBeNull();
    });

    it('securely links Google identity to existing email account preserving existing role', async () => {
      // 1. Create a user via normal email/password with manager role
      const email = `existing_staff_${Date.now()}@orderwise.com`;
      await query(
        `INSERT INTO users (name, email, password_hash, role, active)
         VALUES ('Existing Staff', $1, 'hashed_pw', 'inventory_manager', true);`,
        [email]
      );

      const googleId = `gid_link_${Date.now()}`;

      // 2. Authenticate with Google using the same email
      const result = await googleAuthService.authenticateGoogleUser({
        googleId,
        email,
        name: 'Existing Staff Updated',
        picture: 'https://example.com/staff.png',
      });

      expect(result.isLinked).toBe(true);
      expect(result.isNewUser).toBe(false);
      expect(result.user.role).toBe('inventory_manager'); // Role PRESERVED!

      // 3. Verify in DB
      const dbCheck = await query('SELECT role, google_id, avatar_url, auth_provider FROM users WHERE email = $1', [email]);
      expect(dbCheck.rows[0].role).toBe('inventory_manager');
      expect(dbCheck.rows[0].google_id).toBe(googleId);
      expect(dbCheck.rows[0].avatar_url).toBe('https://example.com/staff.png');
    });

    it('logs in an existing Google user by google_id', async () => {
      const email = `google_repeat_${Date.now()}@example.com`;
      const googleId = `gid_repeat_${Date.now()}`;

      // 1. First registration
      await googleAuthService.authenticateGoogleUser({
        googleId,
        email,
        name: 'Repeat Google User',
        picture: null,
      });

      // 2. Second login with matching googleId
      const loginResult = await googleAuthService.authenticateGoogleUser({
        googleId,
        email,
        name: 'Repeat Google User',
        picture: 'https://example.com/new_pic.jpg',
      });

      expect(loginResult.isNewUser).toBe(false);
      expect(loginResult.isLinked).toBe(false);
      expect(loginResult.user.email).toBe(email);
      expect(loginResult.token).toBeDefined();
    });
  });
});
