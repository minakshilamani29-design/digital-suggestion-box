import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import SuggestionDrawer from '../../components/admin/SuggestionDrawer';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import StatusBadge from '../../components/ui/StatusBadge';
import {
  AdminEmptyState,
  AdminErrorState,
  TableRowsSkeleton,
} from '../../components/admin/States';
import { useToast } from '../../components/ui/ToastProvider';
import {
  useByDepartment,
  useDeleteSuggestion,
  useSuggestions,
  useUpdateSuggestion,
} from '../../lib/queries';
import { CATEGORIES } from '../../lib/constants';
import {
  formatDate,
  shortDepartment,
  STATUS_OPTIONS,
} from '../../lib/format';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'title', label: 'Title A–Z' },
];

const EMPTY_FILTERS = {
  status: '',
  departmentId: '',
  category: '',
  sort: 'newest',
};

function pageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const pages = new Set([1, total, current - 1, current, current + 1]);
  return [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
}

function Pagination({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null;

  const pages = pageWindow(meta.page, meta.totalPages);
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <nav
      aria-label="Suggestions pagination"
      className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <p className="text-sm text-ink-muted">
        Showing <span className="font-semibold text-primary">{from}</span>–
        <span className="font-semibold text-primary">{to}</span> of{' '}
        <span className="font-semibold text-primary">{meta.total}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(meta.page - 1)}
          disabled={!meta.hasPreviousPage}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pages.map((page, index) => {
          const previous = pages[index - 1];
          const gap = previous && page - previous > 1;
          return (
            <span key={page} className="flex items-center gap-1">
              {gap && <span className="px-1 text-sm text-ink-subtle">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === meta.page ? 'page' : undefined}
                aria-label={`Page ${page}`}
                className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition-colors ${
                  page === meta.page
                    ? 'bg-primary text-white'
                    : 'border border-border text-ink-muted hover:bg-surface-muted hover:text-primary'
                }`}
              >
                {page}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(meta.page + 1)}
          disabled={!meta.hasNextPage}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export default function AdminSuggestions() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const openId = searchParams.get('open');

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [activeSuggestion, setActiveSuggestion] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const updateMutation = useUpdateSuggestion();
  const deleteMutation = useDeleteSuggestion();

  const queryParams = useMemo(
    () => ({ ...filters, search, page, limit }),
    [filters, search, page, limit],
  );

  const suggestionsQuery = useSuggestions(queryParams);
  const departmentsQuery = useByDepartment();

  const items = suggestionsQuery.data?.items ?? [];
  const meta = suggestionsQuery.data?.meta;

  const departments = useMemo(
    () => [...(departmentsQuery.data ?? [])].sort((a, b) => a.name.localeCompare(b.name)),
    [departmentsQuery.data],
  );

  // Debounce free-text search so the API is not hit on every keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = searchInput.trim();
      setSearch((current) => (current === next ? current : next));
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Open a suggestion passed from the overview page (?open=<id>).
  useEffect(() => {
    if (!openId || items.length === 0) return;
    const match = items.find((item) => item.id === openId);
    if (match && activeSuggestion?.id !== match.id) {
      setActiveSuggestion(match);
    }
  }, [openId, items, activeSuggestion?.id]);

  const clearOpenParam = useCallback(() => {
    if (!openId) return;
    const next = new URLSearchParams(searchParams);
    next.delete('open');
    setSearchParams(next, { replace: true });
  }, [openId, searchParams, setSearchParams]);

  const closeDrawer = useCallback(() => {
    setActiveSuggestion(null);
    clearOpenParam();
  }, [clearOpenParam]);

  const handleSave = useCallback(
    async (payload) => {
      try {
        const updated = await updateMutation.mutateAsync(payload);
        setActiveSuggestion((current) =>
          current && current.id === updated.id ? updated : current,
        );
        toast({
          variant: 'success',
          title: 'Suggestion updated',
          description: 'The status and administrative response were saved.',
        });
        return updated;
      } catch (error) {
        toast({
          variant: 'error',
          title: 'Update failed',
          description: error?.message || 'The suggestion could not be updated.',
        });
        throw error;
      }
    },
    [updateMutation, toast],
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast({
        variant: 'success',
        title: 'Suggestion deleted',
        description: 'The suggestion and its activity history were removed.',
      });

      if (activeSuggestion?.id === deleteTarget.id) {
        closeDrawer();
      }

      setDeleteTarget(null);

      if (items.length === 1 && page > 1) {
        setPage((current) => Math.max(1, current - 1));
      }
    } catch (error) {
      toast({
        variant: 'error',
        title: 'Delete failed',
        description: error?.message || 'The suggestion could not be deleted.',
      });
    }
  };

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const hasFilters =
    Boolean(search) ||
    Boolean(filters.status) ||
    Boolean(filters.departmentId) ||
    Boolean(filters.category) ||
    filters.sort !== 'newest';

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const isFetching = suggestionsQuery.isFetching;

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Case management</p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">Suggestions</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-muted">
            Search, filter, and triage every resident submission. Open a row to review details,
            update the status, and record an official response.
          </p>
        </div>
        <button
          type="button"
          onClick={() => suggestionsQuery.refetch()}
          disabled={isFetching}
          className="btn btn-secondary"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin motion-safe-only' : ''}`}
            aria-hidden="true"
          />
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <section className="card-surface p-4 sm:p-5" aria-label="Suggestion filters">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label htmlFor="suggestions-search" className="field-label">
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                id="suggestions-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search title, description, or submitter"
                className="input-control pl-10 pr-10"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-status" className="field-label">
              Status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(event) => updateFilter('status', event.target.value)}
              className="input-control"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-department" className="field-label">
              Department
            </label>
            <select
              id="filter-department"
              value={filters.departmentId}
              onChange={(event) => updateFilter('departmentId', event.target.value)}
              className="input-control"
              disabled={departmentsQuery.isLoading}
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {shortDepartment(department.name)}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-category" className="field-label">
              Category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(event) => updateFilter('category', event.target.value)}
              className="input-control"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-sort" className="field-label">
              Sort by
            </label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(event) => updateFilter('sort', event.target.value)}
              className="input-control"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex items-center gap-2 text-sm text-ink-muted">
            <SlidersHorizontal className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
            {meta ? (
              <span>
                <span className="font-semibold text-primary">{meta.total}</span>{' '}
                {meta.total === 1 ? 'suggestion' : 'suggestions'} found
              </span>
            ) : (
              <span>Loading suggestions…</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="rows-per-page" className="text-xs font-medium text-ink-subtle">
              Rows per page
            </label>
            <select
              id="rows-per-page"
              value={limit}
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
            >
              {[10, 25, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-accent-700 transition-colors hover:bg-accent-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {suggestionsQuery.isError && items.length > 0 && (
        <AdminErrorState
          compact
          title="Could not refresh suggestions"
          message="Showing the last loaded results. Try refreshing the data."
          onRetry={() => suggestionsQuery.refetch()}
        />
      )}

      {suggestionsQuery.isError && items.length === 0 ? (
        <AdminErrorState
          title="Suggestions could not be loaded"
          message="Check the backend connection and try again."
          onRetry={() => suggestionsQuery.refetch()}
        />
      ) : suggestionsQuery.isLoading ? (
        <div className="card-surface overflow-hidden">
          <table className="w-full">
            <tbody>
              <TableRowsSkeleton rows={6} columns={6} />
            </tbody>
          </table>
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface p-4 sm:p-6">
          <AdminEmptyState
            title="No suggestions match these filters"
            message="Try a different status, department, or search term to widen the results."
            action={
              hasFilters ? (
                <button type="button" onClick={resetFilters} className="btn btn-secondary">
                  Clear all filters
                </button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className={isFetching ? 'opacity-60 transition-opacity' : ''}>
            {/* Mobile stacked cards */}
            <ul className="divide-y divide-border md:hidden">
              {items.map((suggestion) => (
                <li key={suggestion.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveSuggestion(suggestion)}
                      className="min-w-0 text-left"
                    >
                      <p className="text-sm font-semibold leading-6 text-primary">
                        {suggestion.title}
                      </p>
                    </button>
                    <StatusBadge status={suggestion.status} />
                  </div>
                  <p className="mt-1 text-xs text-ink-subtle">
                    {suggestion.department?.name
                      ? shortDepartment(suggestion.department.name)
                      : 'Unassigned'}{' '}
                    · {formatDate(suggestion.createdAt)}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveSuggestion(suggestion)}
                      className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-700 transition-colors hover:text-accent-800"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      View details
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(suggestion)}
                      className="rounded-lg p-2 text-ink-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                      aria-label={`Delete suggestion: ${suggestion.title}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="table-zebra w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Suggestion
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Department
                    </th>
                    <th scope="col" className="hidden px-4 py-3 font-semibold xl:table-cell">
                      Category
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Submitted
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((suggestion) => (
                    <tr
                      key={suggestion.id}
                      onClick={() => setActiveSuggestion(suggestion)}
                      className="cursor-pointer transition-colors"
                    >
                      <td className="max-w-[320px] px-5 py-3.5">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setActiveSuggestion(suggestion);
                          }}
                          className="block max-w-full text-left"
                        >
                          <span className="block truncate text-sm font-semibold text-primary">
                            {suggestion.title}
                          </span>
                        </button>
                        <p className="mt-0.5 truncate text-xs text-ink-subtle">
                          {suggestion.submitterName || 'Anonymous resident'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-ink-muted">
                        {suggestion.department?.name
                          ? shortDepartment(suggestion.department.name)
                          : 'Unassigned'}
                      </td>
                      <td className="hidden px-4 py-3.5 text-sm text-ink-muted xl:table-cell">
                        {CATEGORIES.find((item) => item.value === suggestion.category)?.label ??
                          suggestion.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={suggestion.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-ink-muted">
                        {formatDate(suggestion.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setActiveSuggestion(suggestion);
                            }}
                            className="rounded-lg p-2 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-primary"
                            aria-label={`View suggestion: ${suggestion.title}`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setDeleteTarget(suggestion);
                            }}
                            className="rounded-lg p-2 text-ink-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                            aria-label={`Delete suggestion: ${suggestion.title}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      )}

      <SuggestionDrawer
        suggestion={activeSuggestion}
        open={Boolean(activeSuggestion)}
        onClose={closeDrawer}
        onSave={handleSave}
        onRequestDelete={(suggestion) => setDeleteTarget(suggestion)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this suggestion?"
        description={
          deleteTarget ? (
            <>
              <span className="font-semibold text-ink">“{deleteTarget.title}”</span> will be
              permanently removed, including its status history. This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete suggestion"
        busy={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
