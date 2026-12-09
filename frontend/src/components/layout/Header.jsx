import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Landmark, LogOut, Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { APP_NAME, NAV_LINKS } from '../../lib/constants';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';

function roleLabel(role) {
  if (role === 'ADMIN') return 'Admin';
  if (role === 'OFFICIAL') return 'Official';
  return 'Citizen';
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const onHome = location.pathname === '/';

  useEffect(() => {
    if (!menuOpen && !userMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, userMenuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    navigate('/login', { replace: true });
  };

  const navTo = (href) => (onHome ? href : `/${href}`);

  return (
    <header className="header-surface sticky top-0 z-40 border-b border-border">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-lg py-1"
          aria-label={`${APP_NAME} home`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white transition-colors group-hover:bg-primary-800">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-primary sm:text-base">
              {APP_NAME}
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-ink-subtle">
              Local Governance Portal
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={navTo(link.href)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-primary-50 hover:text-primary"
            >
              {link.label}
            </a>
          ))}
          {(user?.role === 'ADMIN' || user?.role === 'OFFICIAL') && (
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-primary-50 hover:text-primary ${
                  isActive ? 'text-primary' : 'text-ink-muted'
                }`
              }
            >
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />

          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-ghost hidden sm:inline-flex">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary hidden sm:inline-flex">
                Get started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-primary shadow-sm hover:bg-surface-muted"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
              >
                <span className="max-w-[140px] truncate">{user?.name || 'Account'}</span>
                <span className="rounded-md bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  {roleLabel(user?.role)}
                </span>
                <ChevronDown className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
              </button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-modal"
                    role="menu"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-primary">{user?.name}</p>
                      <p className="truncate text-xs text-ink-subtle">{user?.email}</p>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    {(user?.role === 'ADMIN' || user?.role === 'OFFICIAL') && (
                      <Link
                        to="/dashboard"
                        role="menuitem"
                        className="flex w-full items-center rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-surface-muted hover:text-primary"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-surface-muted hover:text-primary"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="btn btn-ghost h-10 w-10 p-0 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            className="overflow-hidden border-t border-border bg-surface lg:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeInOut' }}
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={navTo(link.href)}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-primary-50 hover:text-primary"
                >
                  {link.label}
                </a>
              ))}
              {(user?.role === 'ADMIN' || user?.role === 'OFFICIAL') && (
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-primary-50 hover:text-primary"
                >
                  Dashboard
                </Link>
              )}
              <div className="my-1 h-px bg-border" />
              <ThemeToggle showLabel className="mt-1" />
              {!isAuthenticated ? (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-secondary mt-2 w-full">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary mt-1 w-full">
                    Get started
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <>
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold text-primary">{user?.name}</p>
                    <p className="text-xs text-ink-subtle">{user?.email}</p>
                  </div>
                  <button type="button" onClick={handleLogout} className="btn btn-secondary mt-1 w-full justify-center">
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
