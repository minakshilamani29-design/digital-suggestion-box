import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  Clock3,
  Mail,
  Save,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import Spinner from '../common/Spinner';
import {
  categoryLabel,
  formatDateTime,
  suggestionReference,
  STATUS_OPTIONS,
} from '../../lib/format';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
const RESPONSE_LIMIT = 2000;

function MetaItem({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
          {label}
        </dt>
        <dd className="mt-0.5 break-words text-sm text-ink">{children}</dd>
      </div>
    </div>
  );
}

export default function SuggestionDrawer({
  suggestion,
  open,
  onClose,
  onSave,
  onRequestDelete,
}) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [status, setStatus] = useState('PENDING');
  const [response, setResponse] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const savingRef = useRef(saving);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    savingRef.current = saving;
    onCloseRef.current = onClose;
  }, [saving, onClose]);

  useEffect(() => {
    if (!suggestion) return;
    setStatus(suggestion.status);
    setResponse(suggestion.adminResponse ?? '');
    setError('');
  }, [suggestion?.id, suggestion?.status, suggestion?.adminResponse]);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!savingRef.current) onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (typeof document === 'undefined') return null;

  const responseValue = suggestion?.adminResponse ?? '';
  const dirty =
    Boolean(suggestion) &&
    (status !== suggestion.status || response.trim() !== responseValue.trim());

  const handleSave = async () => {
    if (!suggestion || saving) return;

    if (response.length > RESPONSE_LIMIT) {
      setError(`Responses must be ${RESPONSE_LIMIT} characters or fewer.`);
      return;
    }

    setSaving(true);
    setError('');

    try {
      await onSave({
        id: suggestion.id,
        status,
        adminResponse: response.trim() ? response.trim() : null,
      });
    } catch (saveError) {
      setError(saveError?.message || 'The suggestion could not be updated. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && suggestion && (
        <div className="fixed inset-0 z-[100]">
          <motion.div
            className="absolute inset-0 bg-primary/45 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={() => {
              if (!saving) onClose();
            }}
            aria-hidden="true"
          />

          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="suggestion-drawer-title"
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.28, ease: 'easeInOut' }}
            className="glass-drawer absolute inset-y-0 right-0 flex w-full max-w-lg flex-col shadow-modal"
          >
            <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                  {suggestionReference(suggestion)}
                </p>
                <h2
                  id="suggestion-drawer-title"
                  className="mt-1 pr-2 text-lg font-semibold leading-snug text-primary"
                >
                  {suggestion.title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-lg p-2 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary disabled:opacity-50"
                aria-label="Close suggestion details"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={suggestion.status} />
                <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-muted ring-1 ring-inset ring-border">
                  {categoryLabel(suggestion.category)}
                </span>
                {suggestion.isAnonymous && (
                  <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-primary-100">
                    Anonymous
                  </span>
                )}
              </div>

              <dl className="mt-5 grid gap-4 rounded-xl border border-border bg-surface-muted/50 p-4 sm:grid-cols-2">
                <MetaItem icon={Building2} label="Department">
                  {suggestion.department?.name || 'Unassigned'}
                </MetaItem>
                <MetaItem icon={Tag} label="Category">
                  {categoryLabel(suggestion.category)}
                </MetaItem>
                <MetaItem icon={CalendarDays} label="Submitted">
                  {formatDateTime(suggestion.createdAt)}
                </MetaItem>
                <MetaItem icon={Clock3} label="Last updated">
                  {formatDateTime(suggestion.updatedAt)}
                </MetaItem>
                <MetaItem icon={User} label="Submitter">
                  {suggestion.submitterName || 'Anonymous resident'}
                </MetaItem>
                <MetaItem icon={Mail} label="Email">
                  {suggestion.submitterEmail ? (
                    <a
                      href={`mailto:${suggestion.submitterEmail}`}
                      className="text-accent-700 underline-offset-2 hover:underline"
                    >
                      {suggestion.submitterEmail}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </MetaItem>
              </dl>

              <div className="mt-6">
                <h3 className="text-sm font-semibold text-primary">Suggestion details</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink-muted">
                  {suggestion.description}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p className="leading-6">{error}</p>
                </div>
              )}

              <div className="mt-6 rounded-xl border border-border p-4">
                <h3 className="text-sm font-semibold text-primary">Administrative action</h3>
                <p className="mt-1 text-xs leading-5 text-ink-subtle">
                  Update the status and record an official response for the resident.
                </p>

                <div className="mt-4">
                  <label htmlFor="drawer-status" className="field-label">
                    Status
                  </label>
                  <select
                    id="drawer-status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="input-control"
                    disabled={saving}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="drawer-response" className="field-label mb-0">
                      Official response
                    </label>
                    <span
                      className={`text-xs tabular-nums ${
                        response.length > RESPONSE_LIMIT
                          ? 'font-semibold text-danger'
                          : 'text-ink-subtle'
                      }`}
                    >
                      {response.length}/{RESPONSE_LIMIT}
                    </span>
                  </div>
                  <textarea
                    id="drawer-response"
                    value={response}
                    onChange={(event) => {
                      setResponse(event.target.value);
                      setError('');
                    }}
                    rows={5}
                    maxLength={RESPONSE_LIMIT}
                    disabled={saving}
                    placeholder="Summarise the action taken or the reason for the decision…"
                    className="input-control mt-1.5 resize-y"
                    aria-describedby="drawer-response-hint"
                  />
                  <p id="drawer-response-hint" className="field-hint">
                    This response is stored with the suggestion and visible to administrators.
                  </p>
                </div>
              </div>
            </div>

            <footer className="flex flex-col-reverse gap-2 border-t border-border bg-surface/50 px-5 py-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                onClick={() => onRequestDelete(suggestion)}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !dirty}
                  className="btn btn-primary"
                >
                  {saving ? (
                    <>
                      <Spinner size="sm" label="Saving changes" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Save changes
                    </>
                  )}
                </button>
              </div>
            </footer>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
