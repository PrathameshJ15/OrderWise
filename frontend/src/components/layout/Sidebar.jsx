import React, { useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import ThemeToggle from '../ui/ThemeToggle';
import {
  LayoutDashboard,
  Package,
  Database,
  ShoppingBag,
  Cpu,
  Sparkles,
  Layers,
  FlaskConical,
  ShieldAlert,
  Truck,
  BarChart3,
  ShieldCheck,
  X,
} from 'lucide-react';

export const ADMIN_NAV_ITEMS = [
  { name: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true, roles: ['admin', 'inventory_manager'] },
  { name: 'Product Management', to: '/admin/products', icon: Package, roles: ['admin', 'inventory_manager'] },
  { name: 'Inventory Management', to: '/admin/inventory', icon: Database, roles: ['admin', 'inventory_manager'] },
  { name: 'Order Management', to: '/admin/orders', icon: ShoppingBag, roles: ['admin', 'inventory_manager'] },
  { name: 'Allocation Center', to: '/admin/allocation', icon: Cpu, roles: ['admin'] },
  { name: 'AI Recommendations', to: '/admin/ai', icon: Sparkles, roles: ['admin'], badge: 'Chatbot' },
  { name: 'Impact Analyzer', to: '/admin/impact', icon: Layers, roles: ['admin'] },
  { name: 'Simulation Lab', to: '/admin/simulations', icon: FlaskConical, roles: ['admin'] },
  { name: 'Alerts', to: '/admin/alerts', icon: ShieldAlert, roles: ['admin', 'inventory_manager'] },
  { name: 'Replenishment', to: '/admin/replenishment', icon: Truck, roles: ['admin', 'inventory_manager'] },
  { name: 'Reports', to: '/admin/reports', icon: BarChart3, roles: ['admin'] },
  { name: 'Audit Viewer', to: '/admin/audit', icon: ShieldCheck, roles: ['admin'] },
];

export default function Sidebar({ mobileOpen = false, onCloseMobile = () => {} }) {
  const { user } = useAuth();
  const userRole = (user?.role || 'admin').toLowerCase();
  const touchStartX = useRef(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const authorizedNavItems = ADMIN_NAV_ITEMS.filter((item) =>
    item.roles.includes(userRole)
  );

  const handleTouchStart = (e) => {
    if (!mobileOpen) return;
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchMove = (e) => {
    if (!mobileOpen || touchStartX.current === null) return;
    const currentX = e.touches?.[0]?.clientX ?? touchStartX.current;
    const delta = currentX - touchStartX.current;
    if (delta < 0) {
      setDragOffsetX(Math.max(-288, delta));
    }
  };

  const handleTouchEnd = () => {
    if (dragOffsetX < -70) {
      onCloseMobile();
    }
    setDragOffsetX(0);
    touchStartX.current = null;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden backdrop-blur-xs ow-fade-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container: w-72 prevents truncation of long labels; swipe left to close on mobile */}
      <aside
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={mobileOpen && dragOffsetX < 0 ? { transform: `translateX(${dragOffsetX}px)`, transition: 'none' } : undefined}
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-s border-r border-bd flex flex-col font-sans transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header: 1 icon mark + 1 text wordmark */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-bd bg-bg/50">
          <Link to="/admin" className="flex items-center space-x-2.5">
            <img src="/logo-icon.png" alt="" className="h-7 w-7 object-contain" />
            <span className="font-display font-bold text-[18px] text-t tracking-tight">
              Order<span className="text-ac">Wise</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full text-t2 hover:text-t hover:bg-s2 cursor-pointer touch-tap"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Badge Subheader */}
        <div className="px-5 py-2.5 border-b border-bd bg-s2/40 flex items-center justify-between text-[12px] font-sans">
          <span className="text-t2 shrink-0">Active role:</span>
          <span
            className={`font-sans text-[11px] font-semibold px-2.5 py-0.5 rounded-pill border shrink-0 whitespace-nowrap ${
              userRole === 'inventory_manager'
                ? 'bg-wa/15 text-wa border-wa/30'
                : 'bg-ac/10 text-ac border-ac/20'
            }`}
          >
            {userRole === 'inventory_manager' ? 'Inventory Manager' : 'Administrator'}
          </span>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Admin Sidebar">
          {authorizedNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 min-h-[44px] rounded-[8px] text-[14px] font-medium transition-colors touch-tap ${
                    isActive
                      ? 'bg-ac text-white font-semibold shadow-xs'
                      : 'text-t2 hover:text-t hover:bg-s2'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 whitespace-nowrap">{item.name}</span>
                    {item.badge && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-[6px] font-sans font-semibold ml-auto ${
                          isActive ? 'bg-white/20 text-white' : 'bg-ac/10 text-ac'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Mobile Settings Strip: Language & Theme for Mobile Viewports */}
        <div className="px-4 py-2.5 border-t border-bd bg-s2/30 flex items-center justify-between lg:hidden text-[12px]">
          <div className="flex items-center space-x-2">
            <span className="text-t2 text-xs">Language:</span>
            <LanguageSwitcher variant="compact" />
          </div>
          <ThemeToggle variant="button" />
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-bd bg-bg/40 text-[12px] text-t2 flex items-center justify-between font-sans pb-safe">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-ok inline-block" />
            <span>Deterministic engine</span>
          </div>
          <span className="text-t2 text-[11px] font-mono">v3.0</span>
        </div>
      </aside>
    </>
  );
}
