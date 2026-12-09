import { AlertTriangle, Inbox, ShieldCheck } from 'lucide-react';
import { SAMPLE_SUGGESTIONS } from '../../lib/suggestions';
import { SkeletonList } from '../common/Skeleton';
import Reveal from '../ui/Reveal';
import SuggestionCard from './SuggestionCard';

function EmptyState() {
  return (
    <div className="card-surface flex flex-col items-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-primary">No public suggestions yet</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">
        Public suggestions will appear here once residents begin submitting ideas and civic
        concerns.
      </p>
      <a href="#submit" className="btn btn-primary mt-5">
        Submit a suggestion
      </a>
    </div>
  );
}

function ErrorState() {
  return (
    <div className="card-surface flex flex-col items-center px-6 py-12 text-center" role="alert">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-danger-soft text-danger">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-primary">
        We couldn&rsquo;t load public suggestions
      </h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-ink-muted">
        There was a problem retrieving the latest suggestions. Please refresh the page or try
        again shortly.
      </p>
    </div>
  );
}

export default function SuggestionList({
  suggestions = SAMPLE_SUGGESTIONS,
  isLoading = false,
  error = null,
}) {
  return (
    <section id="track" className="section-padding bg-surface-muted/60">
      <div className="container-page">
        <Reveal>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Public record</p>
              <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight text-primary sm:text-[32px]">
                Track public suggestions
              </h2>
              <p className="prose-measure mt-4 text-base leading-7 text-ink-muted">
                Browse recent submissions from residents and follow their progress as local
                departments review and respond.
              </p>
            </div>
            <p className="flex items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs leading-5 text-ink-muted lg:max-w-xs">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-700"
                aria-hidden="true"
              />
              Published with identifying details removed. Every status is visible to the
              community.
            </p>
          </div>
        </Reveal>

        <div className="mt-10">
          {isLoading ? (
            <SkeletonList count={3} />
          ) : error ? (
            <ErrorState />
          ) : suggestions.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {suggestions.map((suggestion, index) => (
                <Reveal
                  key={suggestion.reference}
                  as="li"
                  delay={index * 0.06}
                  className="h-full"
                >
                  <SuggestionCard suggestion={suggestion} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
