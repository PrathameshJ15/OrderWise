import React, { useState } from 'react';
import { API_BASE_URL } from '../../api/client';
import { RefreshCw } from 'lucide-react';

/**
 * Official Google "G" Logo SVG per Google Identity Branding Guidelines.
 */
function GoogleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

/**
 * GoogleSignInButton Component
 *
 * Professional, fully accessible OAuth button adhering strictly to:
 * - Google Identity Branding Guidelines (colors, icon proportion, typography)
 * - OrderWise Design System (dark & light themes, rounded-pill styling, responsive touch targets)
 *
 * @param {Object} props
 * @param {string} [props.text="Continue with Google"] - Button label
 * @param {string} [props.returnTo="/dashboard"] - Destination path post-login
 * @param {string} [props.action="login"] - "login" | "register"
 * @param {string} [props.className] - Optional extra Tailwind classes
 */
export default function GoogleSignInButton({
  text = 'Continue with Google',
  returnTo = '/dashboard',
  action = 'login',
  className = '',
}) {
  const [loading, setLoading] = useState(false);

  const handleGoogleClick = () => {
    setLoading(true);
    // Direct browser redirect to backend Google OAuth initiation route
    const targetUrl = new URL(`${API_BASE_URL}/auth/google`);
    targetUrl.searchParams.set('returnTo', returnTo);
    targetUrl.searchParams.set('action', action);
    window.location.href = targetUrl.toString();
  };

  return (
    <button
      type="button"
      onClick={handleGoogleClick}
      disabled={loading}
      aria-label={text}
      className={`w-full flex items-center justify-center space-x-3 py-2.5 px-4 rounded-pill border border-bd bg-s hover:bg-s2 active:scale-[0.99] text-t text-[14px] font-sans font-medium transition-all duration-200 shadow-sm hover:border-t2/40 disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? (
        <>
          <RefreshCw className="h-4 w-4 animate-spin text-t2" />
          <span className="text-t2 font-normal">Connecting to Google...</span>
        </>
      ) : (
        <>
          <GoogleIcon className="h-4 w-4 shrink-0" />
          <span className="tracking-tight">{text}</span>
        </>
      )}
    </button>
  );
}
