import { motion, useReducedMotion } from 'framer-motion';
import { APP_NAME } from '../../lib/constants';

const PRELOADER_IMAGE_SRC = '/preloader-illustration.png';

// Preload the illustration so it is ready before/when the overlay appears.
if (typeof window !== 'undefined') {
  const img = new Image();
  img.decoding = 'async';
  img.src = PRELOADER_IMAGE_SRC;
}

/**
 * Full-screen first-load preloader.
 * - Shows the civic illustration (centered) with a gentle entrance and float
 * - Shows app name and a thin progress bar below it
 * - Parent controls visibility via AnimatePresence for a smooth fade-out exit
 * - Respects prefers-reduced-motion (static image, simple fade only)
 */
export default function Preloader() {
  const prefersReducedMotion = useReducedMotion();

  const overlayTransition = prefersReducedMotion
    ? { duration: 0.2 }
    : { duration: 0.32, ease: 'easeInOut' };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={overlayTransition}
      role="status"
      aria-live="polite"
      aria-label="Loading Digital Suggestion Box"
    >
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center px-6 text-center">
        {/* Illustration: entrance fades in and rises 12px, then floats gently. */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : { duration: 0.5, ease: 'easeOut' }
          }
        >
          <motion.img
            src={PRELOADER_IMAGE_SRC}
            alt="Citizen sharing feedback"
            width={240}
            height={240}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="mx-auto h-auto w-[180px] select-none mix-blend-multiply sm:w-[240px]"
            animate={
              prefersReducedMotion
                ? { y: 0 }
                : { y: [0, -6, 0] }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 0.5,
                  }
            }
          />
        </motion.div>

        <div className="mt-6">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-700">
            Local Governance
          </p>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-primary sm:text-[28px]">
            {APP_NAME}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Connecting citizens and local offices
          </p>
        </div>

        {/* Thin progress bar */}
        <div
          className="mt-7 h-1 w-full overflow-hidden rounded-full bg-primary-100"
          aria-hidden="true"
        >
          {prefersReducedMotion ? (
            <div className="h-full w-1/3 rounded-full bg-accent" />
          ) : (
            <div className="motion-safe-only h-full w-1/3 rounded-full bg-accent animate-preloader-progress" />
          )}
        </div>

        <span className="sr-only">Loading application</span>
      </div>
    </motion.div>
  );
}
