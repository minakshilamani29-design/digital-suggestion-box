import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function AdminErrorState({
  title = 'Unable to load this data',
  message = 'The dashboard could not reach the server. Check that the API is running and try again.',
  onRetry,
  compact = false,
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-3 rounded-2xl border border-danger/25 bg-danger-soft text-danger ${
        compact ? 'p-4' : 'p-6 sm:flex-row sm:items-center sm:justify-between'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/70 ring-1 ring-inset ring-danger/15">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-0.5 text-sm leading-6 text-danger/90">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary shrink-0">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}

export function AdminEmptyState({
  title = 'Nothing to show yet',
  message = 'New suggestions will appear here as residents submit them.',
  action,
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface-muted/60 text-center ${
        compact ? 'px-4 py-10' : 'px-6 py-14'
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-ink-subtle shadow-sm ring-1 ring-inset ring-border">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-4 text-base font-semibold text-primary">{title}</p>
      <p className="mt-1 max-w-sm text-sm leading-6 text-ink-muted">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card-surface p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-4">
        <div className="skeleton-pulse motion-safe-only h-4 w-24 rounded" />
        <div className="skeleton-pulse motion-safe-only h-10 w-10 rounded-xl" />
      </div>
      <div className="skeleton-pulse motion-safe-only mt-4 h-8 w-20 rounded" />
      <div className="skeleton-pulse motion-safe-only mt-3 h-3.5 w-32 rounded" />
    </div>
  );
}

export function PanelSkeleton({ height = 280, label = 'Loading chart' }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex w-full items-end gap-2 rounded-xl bg-surface-muted/70 p-4"
      style={{ height }}
    >
      {[38, 62, 44, 78, 55, 86, 48, 68, 58, 74].map((value, index) => (
        <div
          key={index}
          className="skeleton-pulse motion-safe-only flex-1 rounded-t"
          style={{ height: `${value}%` }}
        />
      ))}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, columns = 4 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} aria-hidden="true">
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <td key={columnIndex} className="px-4 py-4">
              <div
                className="skeleton-pulse motion-safe-only h-4 rounded"
                style={{ width: `${55 + ((rowIndex * 13 + columnIndex * 17) % 40)}%` }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
