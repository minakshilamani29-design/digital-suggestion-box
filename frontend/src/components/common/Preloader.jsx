import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { APP_NAME, PRELOADER_MIN_DURATION_MS } from '../../lib/constants';

const STATUS_MESSAGES = [
  'Connecting to your community',
  'Loading suggestions',
  'Almost ready',
];

function getStatus(progress) {
  if (progress < 35) return STATUS_MESSAGES[0];
  if (progress < 75) return STATUS_MESSAGES[1];
  return STATUS_MESSAGES[2];
}

/**
 * Polished first-load preloader (pure SVG + Tailwind + Framer Motion).
 * The parent controls visibility via AnimatePresence (minimum display time
 * or until the app is ready, whichever is later). Shown once per session.
 */
export default function Preloader() {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  const words = useMemo(() => APP_NAME.split(' '), []);

  // Lock body scroll while the preloader is visible.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Drive the percentage counter over the minimum display duration.
  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(100);
      return undefined;
    }

    const duration = PRELOADER_MIN_DURATION_MS;
    const start = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - start;
      const next = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(next);
      if (next < 100) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [prefersReducedMotion]);

  const status = getStatus(progress);

  const overlayTransition = prefersReducedMotion
    ? { duration: 0.25, ease: 'easeOut' }
    : { duration: 0.7, ease: [0.4, 0, 0.2, 1], delay: 0.25 };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background"
      initial={{ y: 0, opacity: 1 }}
      animate={{ y: 0, opacity: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 1 }}
      transition={overlayTransition}
      role="status"
      aria-live="polite"
      aria-label="Loading Digital Suggestion Box"
    >
      {/* Faint radial glow (primary ~6% to accent ~4%). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[45%] h-[60%] w-[75%] max-w-3xl -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[46%] h-[42%] w-[55%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.04] blur-3xl"
      />

      {/* Very subtle grid pattern (~3% opacity). */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full text-ink/[0.03]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="preloader-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#preloader-grid)" />
      </svg>

      <div className="relative flex w-full max-w-sm flex-col items-center px-6 text-center">
        {/* Logo mark */}
        <div className="relative flex h-24 w-24 items-center justify-center" aria-hidden="true">
          {/* Single accent ring pulse behind the logo. */}
          {!prefersReducedMotion && (
            <motion.span
              className="absolute inset-0 rounded-full border border-accent/40"
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1.9, opacity: [0, 0.55, 0] }}
              transition={{ duration: 1.1, ease: 'easeOut', delay: 0.3 }}
            />
          )}

          <motion.div
            className="relative flex h-20 w-20 items-center justify-center"
            exit={prefersReducedMotion ? { opacity: 0 } : { scale: 1.05, opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.2 }
                : { duration: 0.28, ease: [0.4, 0, 0.2, 1] }
            }
          >
            <svg
              viewBox="0 0 24 24"
              className="h-16 w-16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Soft fill that appears after the outline draws. */}
              <motion.path
                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                className="fill-primary"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 0.06 }}
                transition={
                  prefersReducedMotion ? { duration: 0 } : { duration: 0.5, delay: 0.95 }
                }
              />
              {/* Bubble outline draws in. */}
              <motion.path
                d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                className="stroke-primary"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 1, ease: 'easeInOut' }
                }
              />
              {/* Check mark draws in (teal). */}
              <motion.path
                d="m8.2 10.6 2.3 2.3 5.2-5.3"
                className="stroke-accent"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.45, ease: 'easeOut', delay: 1.05 }
                }
              />
            </svg>
          </motion.div>
        </div>

        {/* Wordmark */}
        <motion.h1
          className="mt-6 flex flex-wrap justify-center gap-x-[0.35em] text-2xl font-semibold tracking-tight text-primary sm:text-[1.7rem]"
          initial="hidden"
          animate="visible"
          aria-label={APP_NAME}
        >
          {words.map((word, index) => (
            <motion.span
              key={`${word}-${index}`}
              className="inline-block"
              variants={{
                hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: 'easeOut', delay: 0.55 + index * 0.1 }
              }
            >
              {word}
            </motion.span>
          ))}
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="mt-3 text-sm leading-6 text-text-muted sm:text-[0.95rem]"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.45, ease: 'easeOut', delay: 1.05 }
          }
        >
          Your voice. Your community.
        </motion.p>

        {/* Progress row */}
        <div className="mt-10 w-full max-w-[18rem]">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium tracking-wide text-text-muted">
            <span>Loading</span>
            <span className="tabular-nums text-primary">{progress}%</span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-primary/10"
            aria-hidden="true"
          >
            {prefersReducedMotion ? (
              <div className="h-full w-full rounded-full bg-primary/30" />
            ) : (
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              />
            )}
          </div>
          <div className="mt-3 h-5 text-xs text-text-muted" aria-live="polite">
            {prefersReducedMotion ? (
              <span>Almost ready</span>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={status}
                  className="block"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  {status}
                </motion.span>
              </AnimatePresence>
            )}
          </div>
        </div>

        <span className="sr-only">Loading</span>
      </div>
    </motion.div>
  );
}
