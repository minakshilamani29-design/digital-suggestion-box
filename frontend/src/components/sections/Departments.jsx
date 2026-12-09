import { Building2 } from 'lucide-react';
import { DEPARTMENTS } from '../../lib/constants';
import Reveal from '../ui/Reveal';

const FALLBACK_DESCRIPTIONS = {
  'Public Works Department': 'Roads, streets, footpaths, and general civic infrastructure.',
  'Sanitation Department': 'Waste collection, cleanliness, and public sanitation services.',
  'Water Supply Department': 'Water supply, pipelines, and drinking water concerns.',
  'Electricity Department': 'Street lighting and local electrical infrastructure.',
  'Public Safety Department': 'Community safety, traffic concerns, and public safety reporting.',
  'Parks and Recreation Department': 'Parks, playgrounds, and public recreation spaces.',
  'Health Department': 'Public health services and community health concerns.',
  'Education Department': 'Public education facilities and school-related civic issues.',
  'General Administration': 'General civic matters that do not fit a specific department.',
};

function fallbackDepartments() {
  return DEPARTMENTS.map((name) => ({
    id: name,
    name,
    description: FALLBACK_DESCRIPTIONS[name] ?? 'Routes resident suggestions to the responsible civic team.',
    wardArea: 'City-wide',
    suggestionCount: undefined,
  }));
}

export default function Departments({ overview, isLoading = false, isError = false }) {
  const departments = overview?.departments?.length ? overview.departments : fallbackDepartments();

  return (
    <section
      id="departments"
      aria-labelledby="departments-heading"
      className="section-padding border-b border-border bg-surface"
    >
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <div className="max-w-2xl">
              <p className="eyebrow">Departments</p>
              <h2
                id="departments-heading"
                className="mt-3 text-balance text-2xl font-semibold tracking-tight text-primary sm:text-[32px]"
              >
                The teams that receive and resolve suggestions
              </h2>
              <p className="prose-measure mt-4 text-base leading-7 text-ink-muted">
                Every suggestion is routed to the department responsible for that service area.
                These are the civic teams connected to this portal.
              </p>
            </div>
          </Reveal>
          {isError && (
            <p className="text-xs leading-5 text-ink-subtle" role="status">
              Department details are temporarily unavailable. Showing the standard directory.
            </p>
          )}
        </div>

        <Reveal className="mt-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="card-surface p-5 sm:p-6"
                    aria-hidden="true"
                  >
                    <div className="skeleton-pulse motion-safe-only h-11 w-11 rounded-lg" />
                    <div className="skeleton-pulse motion-safe-only mt-4 h-5 w-3/4 rounded" />
                    <div className="skeleton-pulse motion-safe-only mt-3 h-4 w-full rounded" />
                    <div className="skeleton-pulse motion-safe-only mt-2 h-4 w-2/3 rounded" />
                  </div>
                ))
              : departments.map((department) => (
                  <article
                    key={department.id}
                    className="card-surface flex h-full flex-col p-5 transition-shadow duration-200 hover:shadow-card-hover sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary ring-1 ring-inset ring-primary-100">
                        <Building2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      {typeof department.suggestionCount === 'number' && (
                        <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-muted ring-1 ring-inset ring-border">
                          {department.suggestionCount}{' '}
                          {department.suggestionCount === 1 ? 'suggestion' : 'suggestions'}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-primary">{department.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">
                      {department.description || 'Routes resident suggestions to the responsible civic team.'}
                    </p>
                    <p className="mt-auto pt-4 text-xs font-medium text-ink-subtle">
                      {department.wardArea || 'City-wide'}
                    </p>
                  </article>
                ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
