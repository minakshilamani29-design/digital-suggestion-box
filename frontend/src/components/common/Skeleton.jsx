/**
 * Shared skeleton primitives for consistent loading states.
 * Uses a soft pulse animation; the global reduced-motion CSS disables animation
 * where appropriate.
 */

function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'animate-pulse rounded-md bg-slate-200/80 motion-safe-only',
        className,
      )}
    />
  );
}

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={cx('card-surface p-5', className)} aria-hidden="true">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="mt-3 h-4 w-1/3" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="mt-4 space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton
            key={index}
            className={cx('h-4', index === lines - 1 ? 'w-2/3' : 'w-full')}
          />
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3, className = '' }) {
  return (
    <div className={cx('space-y-4', className)} role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export default Skeleton;
