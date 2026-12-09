import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  ExternalLink,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../lib/format';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import ThemeToggle from '../ui/ThemeToggle';

const NAV_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'OFFICIAL'] },
  { label: 'Suggestions', to: '/dashboard/suggestions', icon: MessageSquareText, roles: ['ADMIN', 'OFFICIAL'] },
  { label: 'Departments', to: '/dashboard/departments', icon: Building2, roles: ['ADMIN'] },
];

const PAGE_TITLES = {
  '/dashboard': 'Overview',
  '/dashboard/suggestions': 'Suggestions',
  '/dashboard/departments': 'Departments',
  '/admin/dashboard': 'Overview',
  '/admin/suggestions': 'Suggestions',
  '/admin/departments': 'Departments',
};

function SidebarContent({ onNavigate, onClose, showClose = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    navigate('/login', { replace: true });
  };

  const items = NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(user?.role));

  return (
    <>
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5 lg:h-[72px]">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl"
          aria-label="Digital Suggestion Box workspace"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-inset ring-white/15">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-white">Digital Suggestion Box</span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-primary-200">
              Workspace
            </span>
          </span>
        </Link>
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-primary-200 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="px-5 pb-3 pt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-200">
        Workspace
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-1 px-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white shadow-sm ring-1 ring-inset ring-white/10'
                    : 'text-primary-200 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-white/10 p-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-primary-200 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-5 w-5" aria-hidden="true" />
          View public site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-primary-200 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
          Sign out
        </button>
      </div>

      <div className="border-t border-white/10 px-5 py-4">
        <p className="text-xs font-semibold text-white">{user?.name}</p>
        <p className="mt-0.5 truncate text-[11px] text-primary-200">{user?.email}</p>
      </div>
    </>
  );
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Workspace';

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-surface-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-primary lg:flex">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="admin-overlay"
              className="fixed inset-0 z-40 bg-primary/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="admin-sidebar"
              id="admin-mobile-nav"
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-primary shadow-modal lg:hidden"
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.25, ease: 'easeInOut' }}
              aria-label="Workspace navigation"
            >
              <SidebarContent
                showClose
                onClose={() => setMobileOpen(false)}
                onNavigate={() => setMobileOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn btn-ghost h-10 w-10 shrink-0 p-0 lg:hidden"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="admin-mobile-nav"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-subtle sm:text-[11px]">
                {user?.role === 'OFFICIAL' ? 'Official workspace' : 'Administration'}
              </p>
              <h1 className="truncate text-base font-semibold text-primary sm:text-lg">
                {pageTitle}
              </h1>
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <div className="text-right">
                <p className="text-sm font-semibold text-primary">{user?.name}</p>
                <p className="max-w-[220px] truncate text-xs text-ink-subtle">{user?.email}</p>
              </div>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary ring-1 ring-inset ring-border"
                aria-hidden="true"
              >
                {getInitials(user?.name)}
              </span>
            </div>
            <ThemeToggle />
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary ring-1 ring-inset ring-border sm:hidden"
              aria-hidden="true"
            >
              {getInitials(user?.name)}
            </span>
          </div>
        </header>

        <main id="main-content" className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
