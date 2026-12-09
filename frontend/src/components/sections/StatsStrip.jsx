import { Building2, CheckCircle2, Inbox } from 'lucide-react';

const ITEMS = [
  {
    key: 'total',
    label: 'Suggestions received',
    description: 'Submissions recorded to date',
    icon: Inbox,
  },
  {
    key: 'resolved',
    label: 'Resolved',
    description: 'Closed with an official response',
    icon: CheckCircle2,
  },
  {
    key: 'departments',
    label: 'Departments connected',
    description: 'Civic teams receiving suggestions',
    icon: Building2,
  },
];

export default function StatsStrip({ overview, isLoading = false, isError = false }) {
  const stats = overview?.stats;

  return (
    <section aria-labelledby="stats-heading" className="border-b border-border bg-surface">
      <div className="container-page py-10 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Service at a glance</p>
            <h2 id="stats-heading" className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
              Live civic engagement figures
            </h2>
          </div>
          <p className="text-xs text-ink-subtle">
            {isError ? 'Live figures are temporarily unavailable.' : 'Updated from live records.'}
          </p>
        </div>

        <dl
          className="mt-8 grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          aria-busy={isLoading}
        >
          {ITEMS.map(({ key, label, description, icon: Icon }, index) => {
            const value = stats?.[key];
            return (
              <div
                key={key}
                className={`flex items-start gap-4 py-6 first:pt-0 last:pb-0 sm:py-0 sm:px-8 ${
                  index === 0 ? 'sm:pl-0' : ''
                } ${index === ITEMS.length - 1 ? 'sm:pr-0' : ''}`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-100">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm font-medium text-ink-muted">{label}</dt>
                  <dd
                    className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-primary"
                    aria-live="polite"
                  >
                    {isLoading ? (
                      <span
                        className="skeleton-pulse motion-safe-only inline-block h-8 w-16 rounded"
                        aria-hidden="true"
                      />
                    ) : (
                      <>
                        {typeof value === 'number' ? value.toLocaleString('en-US') : '—'}
                        {isLoading && <span className="sr-only">Loading figure</span>}
                      </>
                    )}
                  </dd>
                  <p className="mt-1 text-xs leading-5 text-ink-subtle">{description}</p>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
