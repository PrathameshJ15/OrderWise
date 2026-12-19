import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Lock, Mail, AlertTriangle, ArrowRight, RefreshCw, KeyRound } from 'lucide-react';
import AnimatedRedWaves from '../components/ui/AnimatedRedWaves';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  const getDestination = (loggedInUser) => {
    const role = (loggedInUser?.role || '').toLowerCase();
    if (role === 'customer') {
      if (from && !from.startsWith('/admin') && from !== '/login' && from !== '/') {
        return from;
      }
      return '/dashboard';
    }
    if (role === 'admin' || role === 'inventory_manager') {
      if (from && (from.startsWith('/admin') || ['/solutions', '/pricing', '/security'].includes(from))) {
        return from;
      }
      return '/admin';
    }
    return '/dashboard';
  };

  // Handle incoming OAuth redirect error parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const err = params.get('error');
    const msg = params.get('message');
    if (err) {
      if (err === 'oauth_cancelled') {
        setLocalError('Google sign-in was cancelled.');
      } else if (err === 'google_oauth_not_configured' || err === 'GOOGLE_OAUTH_NOT_CONFIGURED') {
        setLocalError('Google OAuth is not configured on this server. Please sign in with email and password, or supply GOOGLE_CLIENT_ID in backend/.env.');
      } else if (err === 'GOOGLE_EMAIL_NOT_VERIFIED') {
        setLocalError('Your Google email address is unverified. Please verify your email with Google first.');
      } else if (err === 'ACCOUNT_DEACTIVATED') {
        setLocalError('This account has been deactivated. Please contact an administrator.');
      } else {
        setLocalError(msg || `Google authentication error: ${err}`);
      }
    }
  }, [location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);

    try {
      const user = await login(email, password);
      navigate(getDestination(user), { replace: true });
    } catch (err) {
      setLocalError(err?.error?.message || err?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillCredentials = (fillEmail, fillPassword) => {
    setEmail(fillEmail);
    setPassword(fillPassword);
    setLocalError(null);
  };



  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center px-4 font-sans relative">
      {/* Signature animated red wave background in upper-right corner */}
      <AnimatedRedWaves variant="corner" className="fixed" />
      {/* Subtle upper-right ambient red lighting */}
      <div
        className="fixed top-0 right-0 w-[500px] h-[400px] pointer-events-none rounded-full blur-[120px] -z-0"
        style={{
          background: 'radial-gradient(ellipse at 85% 5%, rgba(198, 40, 40, 0.12), transparent 50%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-md w-full bg-s border border-bd rounded-card p-8 shadow-none relative z-10">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Link to="/" className="flex items-center space-x-2">
              <img src="/logo-icon.png" alt="OrderWise" className="h-7 w-7 object-contain" />
              <span className="font-display font-bold text-[19px] tracking-tight text-t">
                Order<span className="text-ac">Wise</span>
              </span>
            </Link>
            <div className="flex items-center space-x-1 text-t2 text-[12px] font-mono">
              <Lock className="h-3.5 w-3.5 text-ac" />
              <span>Secure access</span>
            </div>
          </div>
          {/* Auth Mode Switcher: Sign In / Sign Up */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-[10px] bg-s2 border border-bd mb-5">
            <span className="text-center py-2 text-[13px] font-semibold rounded-[8px] bg-s text-t border border-bd">
              Sign In
            </span>
            <Link
              to="/register"
              className="text-center py-2 text-[13px] font-medium rounded-[8px] text-t2 hover:text-t transition-colors"
            >
              Sign Up
            </Link>
          </div>

          <h1 className="font-display text-[26px] font-bold tracking-tight text-t">
            Sign In to OrderWise
          </h1>
          <p className="text-[14px] text-t2 mt-1">
            Sign in to your account • Deterministic order allocation &amp; supply chain intelligence.
          </p>
        </div>

        {localError && (
          <div className="mb-6 p-4 bg-no/10 border border-no/30 text-no rounded-card text-[13px] flex items-start space-x-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Access error</span>
              <span>{localError}</span>
            </div>
          </div>
        )}

        {/* Google OAuth 2.0 Sign In Button */}
        <div className="space-y-4 mb-4">
          <GoogleSignInButton
            text="Continue with Google"
            returnTo={from || '/dashboard'}
            action="login"
          />

          <div className="relative flex items-center justify-center">
            <div className="border-t border-bd w-full" />
            <span className="bg-s px-3 text-[11px] font-mono text-t2 uppercase tracking-wider shrink-0">
              Or continue with email
            </span>
            <div className="border-t border-bd w-full" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-[13px] font-sans font-medium text-t2 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-t2" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-s2 border border-bd rounded-pill pl-10 pr-4 py-2.5 text-[14px] text-t placeholder-t2/50 focus:outline-none focus:border-ac transition-colors font-sans"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-[13px] font-sans font-medium text-t2 mb-1.5">
              Password
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-t2" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-s2 border border-bd rounded-pill pl-10 pr-4 py-2.5 text-[14px] text-t placeholder-t2/50 focus:outline-none focus:border-ac transition-colors font-sans"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3 space-x-2 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Verifying credentials...</span>
              </>
            ) : (
              <>
                <span>Authenticate Session</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo role autofill buttons (enabled in dev or when VITE_ENABLE_DEMO_LOGINS=true) */}
        {(import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_LOGINS === 'true') && (
          <div className="mt-6 pt-5 border-t border-bd space-y-3">
            <div className="flex items-center justify-between">
              <span className="block text-[12px] font-mono text-t2 font-semibold uppercase tracking-wider">
                Login Roles
              </span>
              <span className="text-[11px] font-mono text-ac font-medium">
                Click to autofill
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[12px] font-mono">
              <button
                type="button"
                disabled={submitting}
                onClick={() => fillCredentials('admin@orderwise.com', 'Admin123!')}
                className="px-2.5 py-2 border border-bd bg-s2 hover:border-ac text-t rounded-pill text-center font-semibold truncate transition-colors disabled:opacity-50 hover:bg-ac/10"
              >
                Admin
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => fillCredentials('manager@orderwise.com', 'Manager123!')}
                className="px-2.5 py-2 border border-bd bg-s2 hover:border-ac text-t rounded-pill text-center font-semibold truncate transition-colors disabled:opacity-50 hover:bg-ac/10"
              >
                Manager
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => fillCredentials('alice@demo.com', 'Alice123!')}
                className="px-2.5 py-2 border border-bd bg-s2 hover:border-ac text-t rounded-pill text-center font-semibold truncate transition-colors disabled:opacity-50 hover:bg-ac/10"
              >
                Customer
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 text-center text-[13px] text-t2">
          <span>New customer account? </span>
          <Link to="/register" className="text-t hover:underline font-semibold ml-1">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
