import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Cpu, ShieldAlert, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Breadcrumbs from './Breadcrumbs';
import AnimatedRedWaves from '../ui/AnimatedRedWaves';

export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const userRole = (user?.role || 'admin').toLowerCase();

  const quickTabs =
    userRole === 'inventory_manager'
      ? [
          { label: 'Overview', to: '/admin', icon: LayoutDashboard, exact: true },
          { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
          { label: 'Inventory', to: '/admin/inventory', icon: Cpu },
          { label: 'Alerts', to: '/admin/alerts', icon: ShieldAlert },
        ]
      : [
          { label: 'Overview', to: '/admin', icon: LayoutDashboard, exact: true },
          { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
          { label: 'Allocate', to: '/admin/allocation', icon: Cpu },
          { label: 'Alerts', to: '/admin/alerts', icon: ShieldAlert },
        ];

  return (
    <div className="min-h-[100dvh] bg-bg text-t flex font-sans selection:bg-ac selection:text-white relative transition-colors">
      {/* Subtle signature animated red wave background */}
      <AnimatedRedWaves variant="corner" className="fixed" />

      {/* Subtle upper-right ambient red lighting */}
      <div
        className="fixed top-0 right-0 w-[650px] h-[500px] pointer-events-none rounded-full blur-[90px] z-0"
        style={{
          background: 'radial-gradient(ellipse at 85% 5%, rgba(198, 40, 40, 0.12), transparent 50%)',
        }}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main App Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 relative z-10">
        {/* Top Navbar */}
        <Navbar onOpenMobile={() => setMobileMenuOpen(true)} />

        {/* Mobile Breadcrumbs Strip */}
        <div className="md:hidden border-b border-bd/60 bg-s2/20 py-2 px-3">
          <Breadcrumbs />
        </div>

        {/* Page Content Viewport */}
        <main className="flex-1 max-w-container w-full mx-auto p-3 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-bd bg-s py-6 px-4 sm:px-8 mt-12 pb-24 lg:pb-6 text-[13px] text-t2 font-sans transition-colors">
          <div className="max-w-container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <span className="text-t font-medium">OrderWise</span> — Deterministic inventory allocation and supply intelligence
            </div>
            <div className="text-t2 text-[12px]">
              All rights reserved • Enterprise Operations
            </div>
          </div>
        </footer>
      </div>

      {/* Thumb-Friendly Mobile Bottom Quick Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-bd bg-s/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 items-stretch max-w-lg mx-auto">
          {quickTabs.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-2 min-h-[54px] text-[11px] font-medium transition-colors touch-tap ${
                    isActive ? 'text-ac font-semibold' : 'text-t2 hover:text-t'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className={`p-1.5 rounded-pill ${isActive ? 'bg-ac/15 text-ac' : ''}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="mt-0.5 truncate max-w-[64px]">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center py-2 min-h-[54px] text-[11px] font-medium text-t2 hover:text-t transition-colors cursor-pointer touch-tap"
            aria-label="Open all modules menu"
          >
            <div className="p-1.5 rounded-pill">
              <Menu className="h-4 w-4" />
            </div>
            <span className="mt-0.5">All</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default AdminLayout;
