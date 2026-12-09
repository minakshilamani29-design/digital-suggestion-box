import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const ToastContext = createContext(null);

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-status-resolved',
    tileClass: 'bg-status-resolved-bg',
    role: 'status',
  },
  error: {
    icon: AlertTriangle,
    iconClass: 'text-status-rejected',
    tileClass: 'bg-status-rejected-bg',
    role: 'alert',
  },
  info: {
    icon: Info,
    iconClass: 'text-accent-700',
    tileClass: 'bg-accent-50',
    role: 'status',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);
  const prefersReducedMotion = usePrefersReducedMotion();

  const remove = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, variant = 'success' }) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((current) => [...current, { id, title, description, variant }]);
      window.setTimeout(() => remove(id), 4500);
      return id;
    },
    [remove],
  );

  const value = useMemo(() => ({ toast, remove }), [toast, remove]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[130] flex flex-col items-end gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-sm"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const variant = VARIANTS[item.variant] ?? VARIANTS.info;
            const Icon = variant.icon;

            return (
              <motion.div
                key={item.id}
                role={variant.role}
                layout
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: prefersReducedMotion ? 0.15 : 0.22, ease: 'easeOut' }}
                className="pointer-events-auto w-full rounded-2xl border border-border bg-surface p-4 shadow-card"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${variant.tileClass}`}
                  >
                    <Icon className={`h-5 w-5 ${variant.iconClass}`} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-sm font-semibold text-primary">{item.title}</p>
                    {item.description && (
                      <p className="mt-0.5 text-sm leading-6 text-ink-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary"
                    aria-label="Dismiss notification"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider.');
  }
  return context;
}
