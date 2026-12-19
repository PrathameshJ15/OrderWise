import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../ui/ThemeToggle';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { useTranslation } from '../../contexts/I18nContext';
import {
  Menu,
  X,
  ArrowRight,
  Shield,
  Layers,
  HelpCircle,
  DollarSign,
  UserPlus,
  Compass,
} from 'lucide-react';

export default function PublicNavbar({ active = '' }) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const swipeStartY = useRef(null);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { label: t('nav.how_it_works') || 'How it works', href: '/#workflow', isHash: true, icon: HelpCircle },
    { label: t('nav.modules') || 'Modules', href: '/#modules', isHash: true, icon: Layers },
    { label: t('nav.solutions') || 'Solutions', href: '/solutions', key: 'solutions', icon: Compass },
    { label: t('nav.pricing') || 'Pricing', href: '/pricing', key: 'pricing', icon: DollarSign },
    { label: t('nav.security') || 'Security', href: '/security', key: 'security', icon: Shield },
  ];

  const handleSheetTouchStart = (e) => {
    swipeStartY.current = e.touches?.[0]?.clientY ?? null;
  };

  const handleSheetTouchEnd = (e) => {
    if (swipeStartY.current === null) return;
    const endY = e.changedTouches?.[0]?.clientY ?? swipeStartY.current;
    if (swipeStartY.current - endY > 56) {
      setMobileOpen(false);
    }
    swipeStartY.current = null;
  };

  return (
    <>
      <header className="border-b border-bd bg-s/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 xl:px-8 py-3 transition-colors shadow-[0_1px_0_rgba(229,9,20,0.35)] pt-safe">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-3 xl:gap-5">
          {/* Brand Logo & Tagline */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <Link to="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap min-h-[44px]">
              <img src="/logo-icon.png" alt="OrderWise" className="h-7 w-7 object-contain shrink-0" />
              <span className="font-display font-bold text-[19px] tracking-tight text-t whitespace-nowrap">
                Order<span className="text-ac">Wise</span>
              </span>
            </Link>
            <div className="hidden 2xl:block border-l border-bd pl-3 shrink-0">
              <span className="text-[12px] font-mono text-t2 block whitespace-nowrap">
                Supply chain &amp; allocation intelligence
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-5 text-[14px] text-t2 font-medium shrink-0" aria-label="Main Navigation">
            {navLinks.map((item) => {
              const isCurrent = active === item.key || (item.isHash && location.pathname === '/' && location.hash === item.href.replace('/', ''));
              const linkClass = `whitespace-nowrap shrink-0 transition-colors ${isCurrent ? 'text-t font-semibold' : 'hover:text-t'}`;
              if (item.isHash && location.pathname === '/') {
                return (
                  <a
                    key={item.key || item.href}
                    href={item.href.replace('/', '')}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                );
              }
              return (
                <Link
                  key={item.key || item.href}
                  to={item.href}
                  className={linkClass}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right CTA Actions & Responsive Drawer Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 whitespace-nowrap">
            <LanguageSwitcher variant="compact" className="hidden sm:inline-block" />
            <ThemeToggle variant="segmented" className="hidden md:inline-flex" />
            <ThemeToggle variant="button" className="hidden sm:inline-flex md:hidden" />

            <Link
              to="/login"
              className="hidden sm:inline-flex text-[14px] text-t2 hover:text-t font-medium transition-colors px-2 whitespace-nowrap shrink-0"
            >
              {t('nav.login')}
            </Link>
            <Link
              to="/register"
              className="hidden md:inline-flex btn-secondary min-h-[38px] px-4 text-[13px] items-center justify-center whitespace-nowrap shrink-0"
            >
              {t('nav.register')}
            </Link>
            {user ? (
              <Link
                to={user.role === 'customer' ? '/dashboard' : '/admin'}
                className="btn-primary min-h-[40px] sm:min-h-[38px] px-3.5 sm:px-5 text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 touch-tap"
              >
                <span>{t('nav.console')}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="sm:hidden btn-primary min-h-[40px] px-4 text-[13px] inline-flex items-center whitespace-nowrap shrink-0 touch-tap"
                >
                  <span>{t('nav.login')}</span>
                </Link>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex btn-primary min-h-[38px] px-5 text-[13px] items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>{t('nav.launch_ops')}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </>
            )}

            {/* Mobile & Tablet Hamburger Button (44x44 touch target) */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden w-11 h-11 rounded-full border border-bd bg-s text-t2 hover:text-t hover:border-t transition-all flex items-center justify-center active:scale-95 cursor-pointer shrink-0 touch-tap"
              aria-label={mobileOpen ? 'Close mobile menu' : 'Open mobile menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5 text-t" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Mobile Slide-Down Drawer & Backdrop (swipe up to dismiss) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex flex-col" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm ow-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Sheet Container */}
          <div
            onTouchStart={handleSheetTouchStart}
            onTouchEnd={handleSheetTouchEnd}
            className="relative w-full bg-s border-b border-bd shadow-2xl flex flex-col max-h-[90dvh] overflow-y-auto overscroll-contain ow-drawer-down"
          >
            {/* Drawer Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-bd flex items-center justify-between bg-s sticky top-0 z-10">
              <div className="flex items-center space-x-2">
                <img src="/logo-icon.png" alt="OrderWise" className="h-6 w-6 object-contain" />
                <span className="font-display font-bold text-[17px] text-t">
                  Order<span className="text-ac">Wise</span>
                </span>
                <span className="text-[11px] font-mono text-t2 pl-2 border-l border-bd">
                  Menu
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <LanguageSwitcher variant="compact" className="sm:hidden" />
                <ThemeToggle variant="segmented" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-11 h-11 rounded-full bg-s2 border border-bd text-t2 hover:text-t flex items-center justify-center cursor-pointer touch-tap"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Drawer Navigation Links */}
            <div className="p-3 sm:p-4 space-y-1.5">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const isCurrent = active === item.key || (item.isHash && location.pathname === '/' && location.hash === item.href.replace('/', ''));

                if (item.isHash && location.pathname === '/') {
                  return (
                    <a
                      key={item.label}
                      href={item.href.replace('/', '')}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-4 py-3.5 min-h-[48px] rounded-card text-[15px] font-medium transition-colors touch-tap ${
                        isCurrent
                          ? 'bg-ac/15 text-t border border-ac/30 font-semibold'
                          : 'text-t2 hover:text-t hover:bg-s2 border border-transparent active:bg-s2'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`h-4 w-4 ${isCurrent ? 'text-ac' : 'text-t2'}`} />
                        <span>{item.label}</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-t2/50" />
                    </a>
                  );
                }

                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-4 py-3.5 min-h-[48px] rounded-card text-[15px] font-medium transition-colors touch-tap ${
                      isCurrent
                        ? 'bg-ac/15 text-t border border-ac/30 font-semibold'
                        : 'text-t2 hover:text-t hover:bg-s2 border border-transparent active:bg-s2'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`h-4 w-4 ${isCurrent ? 'text-ac' : 'text-t2'}`} />
                      <span>{item.label}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-t2/50" />
                  </Link>
                );
              })}
            </div>

            {/* Mobile Actions Footer */}
            <div className="p-4 pt-3 border-t border-bd bg-s2/40 space-y-2.5 pb-safe">
              {user ? (
                <Link
                  to={user.role === 'customer' ? '/dashboard' : '/admin'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full min-h-[48px] text-[14px] flex items-center justify-center space-x-2 touch-tap"
                >
                  <span>Enter Operations Console ({user.role})</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full min-h-[48px] text-[14px] flex items-center justify-center space-x-2 touch-tap"
                  >
                    <span>Launch Operations Portal</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full min-h-[48px] text-[14px] flex items-center justify-center space-x-2 touch-tap"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Create customer account</span>
                  </Link>
                </>
              )}

              {/* Swipe hint + demo notice */}
              <div className="pt-1 text-center flex flex-col items-center gap-1.5">
                <span className="text-[12px] font-mono text-t2">
                  Admin, Manager &amp; Customer demo accounts available
                </span>
                <div className="w-10 h-1 rounded-full bg-bd mt-1" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
