import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Preloader from './components/common/Preloader';
import Spinner from './components/common/Spinner';
import PublicHome from './pages/PublicHome';
import { PRELOADER_MIN_DURATION_MS, PRELOADER_SESSION_KEY } from './lib/constants';
import { useAuth } from './context/AuthContext';

// The administration console is code-split so the public site stays lightweight.
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const DashboardOverview = lazy(() => import('./pages/admin/DashboardOverview'));
const AdminSuggestions = lazy(() => import('./pages/admin/AdminSuggestions'));
const AdminDepartments = lazy(() => import('./pages/admin/AdminDepartments'));

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Suggestions = lazy(() => import('./pages/Suggestions'));
const SubmitSuggestion = lazy(() => import('./pages/SubmitSuggestion'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-canvas px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Spinner size="lg" label="Loading page" className="text-primary" />
        <p className="text-sm font-medium text-ink-muted">Loading…</p>
      </div>
    </div>
  );
}

function FullPageSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-canvas px-4">
      <div className="flex flex-col items-center gap-3 text-center">
        <Spinner size="lg" label={label} className="text-primary" />
        <p className="text-sm font-medium text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

function roleHome(role) {
  if (role === 'ADMIN' || role === 'OFFICIAL') return '/dashboard';
  return '/';
}

function HomeGate() {
  const { status, user } = useAuth();
  if (status === 'loading') return <FullPageSpinner label="Restoring your session..." />;
  if (status !== 'authenticated' || !user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN' || user.role === 'OFFICIAL') return <Navigate to="/dashboard" replace />;
  return <PublicHome />;
}

function PublicOnlyRoute({ children }) {
  const { status, user } = useAuth();
  if (status === 'loading') return <FullPageSpinner label="Restoring your session..." />;
  if (status === 'authenticated' && user) {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  return children;
}

function shouldShowPreloader() {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(PRELOADER_SESSION_KEY) !== '1';
  } catch {
    // If sessionStorage is unavailable, fall back to showing it once on load.
    return true;
  }
}

function markPreloaderSeen() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors; preloader has already been shown.
  }
}

export default function App() {
  // Show preloader only once per session.
  const [showPreloader] = useState(() => shouldShowPreloader());
  const [appReady, setAppReady] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(!showPreloader);
  const { status: authStatus } = useAuth();

  useEffect(() => {
    // App is ready once auth session restore has settled (or there is no session to restore).
    if (authStatus !== 'loading') setAppReady(true);
  }, [authStatus]);

  useEffect(() => {
    if (!showPreloader) return undefined;

    const timer = window.setTimeout(() => {
      setMinTimeElapsed(true);
    }, PRELOADER_MIN_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [showPreloader]);

  // When a preloader was already shown this session, still block on auth restore
  // to avoid a flash of the wrong page.
  const isSessionRestoreBlocking = !showPreloader && authStatus === 'loading';
  const isPreloaderVisible = showPreloader && (!appReady || !minTimeElapsed);

  useEffect(() => {
    if (showPreloader && !isPreloaderVisible) {
      markPreloaderSeen();
    }
  }, [showPreloader, isPreloaderVisible]);

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-modal"
      >
        Skip to main content
      </a>

      <AnimatePresence>{isPreloaderVisible && <Preloader />}</AnimatePresence>

      {isSessionRestoreBlocking ? (
        <FullPageSpinner label="Restoring your session..." />
      ) : (
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomeGate />} />

            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <Register />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/suggestions"
              element={
                <ProtectedRoute>
                  <Suggestions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/submit"
              element={
                <ProtectedRoute>
                  <SubmitSuggestion />
                </ProtectedRoute>
              }
            />

            <Route path="/admin/login" element={<Navigate to="/login" replace />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['ADMIN', 'OFFICIAL']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardOverview />} />
              <Route path="suggestions" element={<AdminSuggestions />} />
              <Route
                path="departments"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <AdminDepartments />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>

            {/* Role-aware dashboard route (used by login redirect / nav) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={['ADMIN', 'OFFICIAL']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardOverview />} />
              <Route path="suggestions" element={<AdminSuggestions />} />
              <Route
                path="departments"
                element={
                  <ProtectedRoute roles={['ADMIN']}>
                    <AdminDepartments />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      )}
    </div>
  );
}
