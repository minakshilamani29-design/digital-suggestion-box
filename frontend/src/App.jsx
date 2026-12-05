import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, MessageSquarePlus, ShieldCheck, Users } from 'lucide-react';
import Preloader from './components/common/Preloader';
import {
  APP_NAME,
  APP_TAGLINE,
  PRELOADER_MIN_DURATION_MS,
  PRELOADER_SESSION_KEY,
} from './lib/constants';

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

  useEffect(() => {
    // Phase 1 bootstrap: no API/auth to await yet, so the app is ready on mount.
    // In later phases this can wait for auth/session hydration.
    setAppReady(true);
  }, []);

  useEffect(() => {
    if (!showPreloader) return undefined;

    const timer = window.setTimeout(() => {
      setMinTimeElapsed(true);
    }, PRELOADER_MIN_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [showPreloader]);

  const isPreloaderVisible = showPreloader && (!appReady || !minTimeElapsed);

  useEffect(() => {
    if (showPreloader && !isPreloaderVisible) {
      markPreloaderSeen();
    }
  }, [showPreloader, isPreloaderVisible]);

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <AnimatePresence>{isPreloaderVisible && <Preloader />}</AnimatePresence>

      {/* Phase 1 shell: verifies Tailwind tokens + layout foundation. Full pages come in later phases. */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur">
          <div className="container-page flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-primary">{APP_NAME}</p>
                <p className="text-xs text-ink-muted">Local Governance Portal</p>
              </div>
            </div>

            <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex">
              <span className="text-primary">Home</span>
              <span className="cursor-default">Public Suggestions</span>
              <span className="cursor-default">Track Status</span>
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-50 sm:inline-flex"
              >
                Sign in
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-800"
              >
                Submit a Suggestion
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <section className="border-b border-border bg-white">
            <div className="container-page grid gap-10 py-14 lg:grid-cols-2 lg:items-center lg:py-20">
              <div>
                <p className="inline-flex items-center rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-xs font-semibold tracking-wide text-accent-700">
                  Built for transparent local governance
                </p>
                <h1 className="mt-5 max-w-xl text-balance text-4xl font-bold tracking-tight text-primary sm:text-5xl">
                  Your voice can shape a better community.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-7 text-ink-muted sm:text-lg">
                  {APP_TAGLINE} Submit ideas, report civic issues, and follow progress as
                  local officials review and respond.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-800"
                  >
                    Submit a Suggestion
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-surface-muted"
                  >
                    Browse Public Suggestions
                  </button>
                </div>
                <p className="mt-4 text-sm text-ink-subtle">
                  Phase 1 foundation: setup, design tokens, and preloader are active.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="card-surface p-5">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-50 text-accent-700">
                    <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-semibold text-primary">Submit with clarity</h2>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    Share suggestions with category, location, and details that help officials act.
                  </p>
                </div>
                <div className="card-surface p-5">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-semibold text-primary">Community visibility</h2>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    Public suggestions and upvotes surface the issues that matter most to residents.
                  </p>
                </div>
                <div className="card-surface p-5 sm:col-span-2">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-status-resolved-bg text-status-resolved">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-semibold text-primary">Track official action</h2>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-ink-muted">
                    Follow each suggestion from review to resolution with clear status updates and
                    official responses.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center rounded-full bg-status-review-bg px-2.5 py-1 text-xs font-medium text-status-review ring-1 ring-inset ring-amber-200">
                      Under Review
                    </span>
                    <span className="inline-flex items-center rounded-full bg-status-progress-bg px-2.5 py-1 text-xs font-medium text-status-progress ring-1 ring-inset ring-blue-200">
                      In Progress
                    </span>
                    <span className="inline-flex items-center rounded-full bg-status-resolved-bg px-2.5 py-1 text-xs font-medium text-status-resolved ring-1 ring-inset ring-green-200">
                      Resolved
                    </span>
                    <span className="inline-flex items-center rounded-full bg-status-rejected-bg px-2.5 py-1 text-xs font-medium text-status-rejected ring-1 ring-inset ring-red-200">
                      Rejected
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-border bg-white">
          <div className="container-page flex flex-col gap-3 py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} {APP_NAME}. For community use.</p>
            <div className="flex items-center gap-4">
              <span className="cursor-default hover:text-primary">Contact</span>
              <span className="cursor-default hover:text-primary">Privacy Policy</span>
              <span className="cursor-default hover:text-primary">Terms</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
