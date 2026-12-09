import { useMemo } from 'react';
import { Building2, Layers3, RefreshCw, TrendingUp } from 'lucide-react';
import {
  AdminEmptyState,
  AdminErrorState,
  PanelSkeleton,
  StatCardSkeleton,
} from '../../components/admin/States';
import { useByCategory, useByDepartment } from '../../lib/queries';
import { CATEGORIES } from '../../lib/constants';
import { categoryLabel, shortDepartment } from '../../lib/format';

export default function AdminDepartments() {
  const departmentQuery = useByDepartment();
  const categoryQuery = useByCategory();

  const departments = useMemo(
    () =>
      [...(departmentQuery.data ?? [])].sort((a, b) => b.count - a.count),
    [departmentQuery.data],
  );

  const categories = useMemo(
    () =>
      [...(categoryQuery.data ?? [])].sort((a, b) => b.count - a.count),
    [categoryQuery.data],
  );

  const totalSuggestions = departments.reduce((sum, item) => sum + item.count, 0);
  const topDepartment = departments[0];
  const topCategory = categories[0];

  const refresh = () => {
    departmentQuery.refetch();
    categoryQuery.refetch();
  };

  const isRefreshing = departmentQuery.isFetching || categoryQuery.isFetching;

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Civic directory</p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">Departments</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-muted">
            Workload and category distribution across the departments that receive and resolve
            resident suggestions.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={isRefreshing}
          className="btn btn-secondary"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin motion-safe-only' : ''}`}
            aria-hidden="true"
          />
          {isRefreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {departmentQuery.isError ? (
        <AdminErrorState
          title="Departments could not be loaded"
          message="Check that the backend API is running and try again."
          onRetry={() => departmentQuery.refetch()}
        />
      ) : departmentQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="card-surface flex items-center gap-4 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary ring-1 ring-inset ring-primary-100">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-ink-muted">Departments</p>
              <p className="mt-0.5 text-2xl font-semibold text-primary">{departments.length}</p>
            </div>
          </div>
          <div className="card-surface flex items-center gap-4 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-100">
              <Layers3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-ink-muted">Routed suggestions</p>
              <p className="mt-0.5 text-2xl font-semibold text-primary">{totalSuggestions}</p>
            </div>
          </div>
          <div className="card-surface flex items-center gap-4 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-status-review-bg text-status-review ring-1 ring-inset ring-status-review/15">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-muted">Highest workload</p>
              <p className="mt-0.5 truncate text-base font-semibold text-primary">
                {topDepartment ? shortDepartment(topDepartment.name) : 'No activity'}
                {topDepartment && (
                  <span className="ml-1.5 text-sm font-medium text-ink-subtle">
                    ({topDepartment.count})
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card-surface xl:col-span-2" aria-labelledby="department-list-title">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2 id="department-list-title" className="text-base font-semibold text-primary">
              Department workload
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Number of suggestions routed to each department.
            </p>
          </div>

          {departmentQuery.isError ? (
            <div className="p-5 sm:p-6">
              <AdminErrorState
                compact
                title="Department data is unavailable"
                message="Try refreshing to load the department distribution."
                onRetry={() => departmentQuery.refetch()}
              />
            </div>
          ) : departmentQuery.isLoading ? (
            <div className="space-y-4 p-5 sm:p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-xl bg-slate-200/60 motion-safe-only"
                />
              ))}
            </div>
          ) : departments.length === 0 ? (
            <div className="p-5 sm:p-6">
              <AdminEmptyState
                compact
                title="No departments found"
                message="Department records will appear after the backend seed runs."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {departments.map((department, index) => {
                const share =
                  totalSuggestions > 0
                    ? Math.round((department.count / totalSuggestions) * 100)
                    : 0;

                return (
                  <li key={department.id} className="px-5 py-4 sm:px-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-xs font-semibold text-ink-muted ring-1 ring-inset ring-border">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-primary">
                            {department.name}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-subtle">
                            {department.count}{' '}
                            {department.count === 1 ? 'suggestion' : 'suggestions'} · {share}% of
                            total
                          </p>
                        </div>
                      </div>
                      <span className="text-lg font-semibold tabular-nums text-primary">
                        {department.count}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-accent-600 transition-[width] duration-500 ease-out"
                        style={{ width: `${share}%` }}
                        aria-hidden="true"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card-surface" aria-labelledby="category-list-title">
          <div className="border-b border-border px-5 py-4 sm:px-6">
            <h2 id="category-list-title" className="text-base font-semibold text-primary">
              Categories
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Submission mix across civic categories.
            </p>
          </div>

          {categoryQuery.isError ? (
            <div className="p-5 sm:p-6">
              <AdminErrorState
                compact
                title="Category data is unavailable"
                message="Try refreshing to load category counts."
                onRetry={() => categoryQuery.refetch()}
              />
            </div>
          ) : categoryQuery.isLoading ? (
            <div className="p-5 sm:p-6">
              <PanelSkeleton height={300} label="Loading category distribution" />
            </div>
          ) : categories.length === 0 ? (
            <div className="p-5 sm:p-6">
              <AdminEmptyState
                compact
                title="No category activity"
                message="Category counts will appear when suggestions are submitted."
              />
            </div>
          ) : (
            <div className="p-5 sm:p-6">
              <div className="mb-5 rounded-xl border border-border bg-surface-muted/60 px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                  Most used category
                </p>
                <p className="mt-1 text-sm font-semibold text-primary">
                  {topCategory ? categoryLabel(topCategory.category) : '—'}
                  {topCategory && (
                    <span className="ml-1.5 font-medium text-ink-subtle">
                      ({topCategory.count})
                    </span>
                  )}
                </p>
              </div>

              <ul className="space-y-4">
                {categories.map((category) => {
                  const share =
                    totalSuggestions > 0
                      ? Math.round((category.count / totalSuggestions) * 100)
                      : 0;
                  const label =
                    CATEGORIES.find((item) => item.value === category.category)?.label ??
                    category.category;

                  return (
                    <li key={category.category}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-ink-muted">{label}</span>
                        <span className="tabular-nums">
                          <span className="font-semibold text-primary">{category.count}</span>
                          <span className="ml-1.5 text-xs text-ink-subtle">{share}%</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full bg-primary-400 transition-[width] duration-500 ease-out"
                          style={{ width: `${share}%` }}
                          aria-hidden="true"
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
