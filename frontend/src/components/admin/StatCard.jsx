import AnimatedNumber from '../ui/AnimatedNumber';

const TONES = {
  primary: {
    icon: 'bg-primary-50 text-primary ring-primary-100',
    accent: 'text-primary',
  },
  pending: {
    icon: 'bg-status-pending-bg text-status-pending ring-status-pending/15',
    accent: 'text-status-pending',
  },
  review: {
    icon: 'bg-status-review-bg text-status-review ring-status-review/15',
    accent: 'text-status-review',
  },
  resolved: {
    icon: 'bg-status-resolved-bg text-status-resolved ring-status-resolved/15',
    accent: 'text-status-resolved',
  },
  accent: {
    icon: 'bg-accent-50 text-accent-700 ring-accent-100',
    accent: 'text-accent-700',
  },
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'primary',
  hint,
  decimals = 0,
  suffix = '',
  loading = false,
}) {
  const styles = TONES[tone] ?? TONES.primary;

  return (
    <div className="card-surface group p-5 transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-sm font-medium text-ink-muted">{label}</p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${styles.icon}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <p className={`mt-3 text-3xl font-semibold tracking-tight ${styles.accent}`}>
        {loading ? (
          <span
            className="skeleton-pulse motion-safe-only inline-block h-8 w-16 rounded"
            aria-hidden="true"
          />
        ) : (
          <>
            <AnimatedNumber value={value} decimals={decimals} />
            {suffix && <span className="ml-0.5 text-xl font-semibold">{suffix}</span>}
          </>
        )}
      </p>

      <p className="mt-2 min-h-[1.25rem] text-xs leading-5 text-ink-subtle">
        {hint || '\u00A0'}
      </p>
    </div>
  );
}
