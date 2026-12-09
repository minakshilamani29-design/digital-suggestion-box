import { Building2, CalendarDays, Tag } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function SuggestionCard({ suggestion }) {
  const { reference, title, description, status, department, category, date } = suggestion;

  return (
    <article className="card-surface flex h-full flex-col p-5 transition-shadow duration-200 hover:shadow-card-hover sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <StatusBadge status={status} />
        <span className="shrink-0 font-mono text-[11px] font-medium tracking-wide text-ink-subtle">
          {reference}
        </span>
      </div>

      <h3 className="mt-4 text-base font-semibold leading-snug text-primary sm:text-lg">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>

      <dl className="mt-auto space-y-2 border-t border-border/70 pt-4 text-xs text-ink-muted">
        <div className="flex items-center gap-2">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
          <dt className="sr-only">Department</dt>
          <dd className="min-w-0 truncate">{department}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
          <dt className="sr-only">Category</dt>
          <dd>{category}</dd>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
          <dt className="sr-only">Submitted</dt>
          <dd>
            <time dateTime={date}>{formatDate(date)}</time>
          </dd>
        </div>
      </dl>
    </article>
  );
}
