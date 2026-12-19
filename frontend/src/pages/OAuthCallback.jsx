import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { RefreshCw, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import AnimatedRedWaves from '../components/ui/AnimatedRedWaves';

/**
 * OAuthCallback Page
 *
 * Handles the redirect return from Google OAuth:
 * 1. Reads token and user information from URL search parameters.
 * 2. Persists token and session into localStorage and AuthContext.
 * 3. Immediately cleans the URL history to ensure sensitive tokens are not retained in browser history.
 * 4. Routes the user directly to their authorized portal (Admin or Customer) based on their role.
 */
export default function OAuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { handleOAuthSuccess, setUser } = useAuth();
  const [status, setStatus] = useState('processing'); // 'processing' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Prefer URL fragment (#...) so tokens never leak to server logs or Referer headers;
    // fall back to query string (?...) for backwards compatibility.
    const rawHash = location.hash ? location.hash.replace(/^#/, '') : '';
    const params = new URLSearchParams(rawHash || location.search);
    if (typeof window !== 'undefined' && (window.location.hash || window.location.search)) {
      window.history.replaceState(null, '', location.pathname);
    }
    const token = params.get('token');
    const refreshToken = params.get('refreshToken');
    const role = (params.get('role') || 'customer').toLowerCase();
    const name = params.get('name') || 'Google User';
    const email = params.get('email') || '';
    const returnTo = params.get('returnTo');
    const errorParam = params.get('error');
    const errorMsg = params.get('message');

    if (errorParam) {
      setStatus('error');
      setErrorMessage(errorMsg || `Authentication error: ${errorParam}`);
      return;
    }

    if (!token) {
      setStatus('error');
      setErrorMessage('No authentication token received from Google callback.');
      return;
    }

    try {
      // Decode JWT payload or build user object
      let userId = 0;
      try {
        const payloadBase64 = token.split('.')[1];
        if (payloadBase64) {
          const decoded = JSON.parse(atob(payloadBase64));
          userId = decoded.userId || decoded.id || 0;
        }
      } catch {
        // Fallback
      }

      const userObj = {
        id: userId,
        name,
        email,
        role,
        auth_provider: 'google',
      };

      // Persist to localStorage
      localStorage.setItem('orderwise_token', token);
      localStorage.setItem('orderwise_user', JSON.stringify(userObj));
      if (refreshToken) {
        localStorage.setItem('orderwise_refresh_token', refreshToken);
      }

      // Update AuthContext state
      if (typeof handleOAuthSuccess === 'function') {
        handleOAuthSuccess(token, userObj);
      } else if (typeof setUser === 'function') {
        setUser(userObj);
      }

      setStatus('success');

      // Determine secure redirect destination based on authoritative RBAC role
      let destination = '/dashboard';
      if (role === 'admin' || role === 'inventory_manager') {
        destination = returnTo && returnTo.startsWith('/admin') ? returnTo : '/admin';
      } else {
        destination = returnTo && !returnTo.startsWith('/admin') && returnTo !== '/login' ? returnTo : '/dashboard';
      }

      // Clean redirect: replace browser URL history so query parameters are stripped
      const timer = setTimeout(() => {
        navigate(destination, { replace: true });
      }, 400);

      return () => clearTimeout(timer);
    } catch (err) {
      console.error('Failed to process OAuth session:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Failed to complete Google sign-in session.');
    }
  }, [location, navigate, handleOAuthSuccess, setUser]);

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center px-4 font-sans relative">
      <AnimatedRedWaves variant="corner" className="fixed" />

      <div className="max-w-md w-full bg-s border border-bd rounded-card p-8 shadow-2xl relative z-10 text-center">
        <div className="flex justify-center mb-5">
          <Link to="/" className="flex items-center space-x-2">
            <img src="/logo-icon.png" alt="OrderWise" className="h-8 w-8 object-contain" />
            <span className="font-display font-bold text-[22px] tracking-tight text-t">
              Order<span className="text-ac">Wise</span>
            </span>
          </Link>
        </div>

        {status === 'processing' && (
          <div className="space-y-4 py-4">
            <RefreshCw className="h-8 w-8 text-ac animate-spin mx-auto" />
            <h2 className="text-lg font-display font-bold text-t">Verifying Google Identity...</h2>
            <p className="text-[13.5px] text-t2 leading-relaxed">
              Securing deterministic session tokens and synchronizing authorization credentials.
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 py-4">
            <CheckCircle2 className="h-9 w-9 text-ok mx-auto animate-bounce" />
            <h2 className="text-lg font-display font-bold text-t">Authentication Verified</h2>
            <p className="text-[13.5px] text-t2 leading-relaxed">
              Session authorized. Redirecting you to your OrderWise portal...
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <div className="p-3 bg-no/10 border border-no/30 text-no rounded-card text-[13px] flex items-start space-x-2.5 text-left">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-no" />
              <div>
                <span className="font-semibold block">Google Sign-In Error</span>
                <span className="text-t2 text-[12.5px]">{errorMessage}</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/login"
                className="btn-primary w-full py-2.5 flex items-center justify-center space-x-2"
              >
                <span>Return to Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
