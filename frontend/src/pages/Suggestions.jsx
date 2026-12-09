import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';

export default function Suggestions() {
  const { isAuthenticated, user } = useAuth();
  const canManage = user?.role === 'ADMIN' || user?.role === 'OFFICIAL';

  useEffect(() => {
    document.title = 'Suggestions · Digital Suggestion Box';
  }, []);

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <main id="main-content" className="container-page py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700">Community</p>
        <h1 className="mt-2 text-3xl font-semibold text-primary">Suggestions</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-muted">
          Browse community suggestions and track how ideas move from review to resolution. Signed-in citizens can submit new suggestions.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="card-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary ring-1 ring-inset ring-border">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-primary">Share an idea</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Have a suggestion for your neighbourhood? Submit it in a few minutes.
            </p>
            <Link
              to={isAuthenticated ? '/submit' : '/login'}
              state={!isAuthenticated ? { from: { pathname: '/submit' } } : undefined}
              className="btn btn-primary mt-5"
            >
              {isAuthenticated ? 'Submit a suggestion' : 'Sign in to submit'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="card-surface p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">For staff</p>
            <h2 className="mt-3 text-lg font-semibold text-primary">Manage incoming suggestions</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Officials and administrators can review, update status, and respond from the dashboard.
            </p>
            {canManage ? (
              <Link to="/dashboard" className="btn btn-secondary mt-5">
                Open dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link to="/login" className="btn btn-secondary mt-5">
                Staff sign in
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-border bg-surface-muted px-5 py-4 text-sm text-ink-muted">
          Public suggestion browsing is being rolled out. For now, use the dashboard (staff) or submit a suggestion (citizens).
        </div>
      </main>
      <Footer />
    </div>
  );
}
