import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Eye,
  Gauge,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../../components/admin/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  AdminEmptyState,
  AdminErrorState,
  PanelSkeleton,
  StatCardSkeleton,
  TableRowsSkeleton,
} from '../../components/admin/States';
import {
  useByDepartment,
  useDashboardStats,
  useSuggestions,
  useTrend,
} from '../../lib/queries';
import {
  formatDate,
  formatShortDate,
  shortDepartment,
  STATUS_META,
} from '../../lib/format';

const RANGES = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
];

const STATUS_ORDER = ['PENDING', 'IN_REVIEW', 'RESOLVED', 'REJECTED'];

function ChartPanel({ title, description, action, children, className = '' }) {
  return (
    <section className={`card-surface flex min-w-0 flex-col p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-primary">{title}</h2>
          {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5 flex-1">{children}</div>
    </section>
  );
}

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 shadow-card">
      <p className="text-xs font-semibold text-primary">
        {formatDate(`${label}T00:00:00`)}
      </p>
      <p className="mt-0.5 text-sm text-ink-muted">
        <span className="font-semibold text-accent-700">{payload[0].value}</span>{' '}
        {payload[0].value === 1 ? 'submission' : 'submissions'}
      </p>
    </div>
  );
}

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 shadow-card">
      <p className="text-xs font-semibold text-primary">{payload[0].name}</p>
      <p className="mt-0.5 text-sm text-ink-muted">
        <span className="font-semibold text-accent-700">{payload[0].value}</span>{' '}
        {payload[0].value === 1 ? 'suggestion' : 'suggestions'}
      </p>
    </div>
  );
}

function DepartmentTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 shadow-card">
      <p className="text-xs font-semibold text-primary">{item.name}</p>
      <p className="mt-0.5 text-sm text-ink-muted">
        <span className="font-semibold text-accent-700">{item.count}</span>{' '}
        {item.count === 1 ? 'suggestion' : 'suggestions'}
      </p>
    </div>
  );
}

function RangeToggle({ value, onChange }) {
  return (
    <div
      className="inline-flex items-center rounded-xl border border-border bg-surface-muted p-1"
      role="group"
      aria-label="Chart date range"
    >
      {RANGES.map((range) => {
        const active = value === range.value;
        return (
          <button
            key={range.value}
            type="button"
            onClick={() => onChange(range.value)}
            aria-pressed={active}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              active
                ? 'bg-surface text-primary shadow-sm ring-1 ring-inset ring-border'
                : 'text-ink-muted hover:text-primary'
            }`}
          >
            {range.label}
          </button>
        );
      })}
    </div>
  );
}

export default function DashboardOverview() {
  const navigate = useNavigate();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [range, setRange] = useState('30d');

  const statsQuery = useDashboardStats();
  const trendQuery = useTrend(range);
  const departmentQuery = useByDepartment();
  const recentQuery = useSuggestions({ page: 1, limit: 5, sort: 'newest' });

  const stats = statsQuery.data;
  const statusData = STATUS_ORDER.map((status) => ({
    status,
    name: STATUS_META[status].label,
    value: stats?.[
      status === 'IN_REVIEW' ? 'inReview' : status.toLowerCase()
    ] ?? 0,
    color: STATUS_META[status].color,
  }));

  const departmentRows = [...(departmentQuery.data ?? [])]
    .sort((a, b) => b.count - a.count)
    .map((department) => ({
      ...department,
      short: shortDepartment(department.name),
    }));

  const recentItems = recentQuery.data?.items ?? [];

  const refreshAll = () => {
    statsQuery.refetch();
    trendQuery.refetch();
    departmentQuery.refetch();
    recentQuery.refetch();
  };

  const isRefreshing =
    statsQuery.isFetching ||
    trendQuery.isFetching ||
    departmentQuery.isFetching ||
    recentQuery.isFetching;

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Live operations</p>
          <h2 className="mt-1 text-xl font-semibold text-primary sm:text-2xl">
            Submission overview
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-ink-muted">
            Real-time counts, response progress, and workload distribution across civic
            departments.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshAll}
          disabled={isRefreshing}
          className="btn btn-secondary"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin motion-safe-only' : ''}`}
            aria-hidden="true"
          />
          {isRefreshing ? 'Refreshing…' : 'Refresh data'}
        </button>
      </div>

      {statsQuery.isError ? (
        <AdminErrorState
          title="Statistics could not be loaded"
          message="Check that the backend API is running on port 4000."
          onRetry={() => statsQuery.refetch()}
        />
      ) : statsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Total submissions"
            value={stats.total}
            icon={Inbox}
            tone="primary"
            hint="All suggestions received"
            index={0}
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={Clock3}
            tone="pending"
            hint="Awaiting first review"
            index={1}
          />
          <StatCard
            label="In review"
            value={stats.inReview}
            icon={Eye}
            tone="review"
            hint="Under active review"
            index={2}
          />
          <StatCard
            label="Resolved"
            value={stats.resolved}
            icon={CheckCircle2}
            tone="resolved"
            hint={`${stats.rejected} rejected in total`}
            index={3}
          />
          <StatCard
            label="Resolution rate"
            value={stats.resolutionRate}
            decimals={1}
            suffix="%"
            icon={Gauge}
            tone="accent"
            hint={`Avg. resolution ${stats.avgResolutionDays} days`}
            index={4}
          />
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartPanel
          title="Submissions over time"
          description="Daily volume of new suggestions received."
          className="xl:col-span-2"
          action={<RangeToggle value={range} onChange={setRange} />}
        >
          {trendQuery.isError ? (
            <AdminErrorState
              compact
              title="Trend data is unavailable"
              message="The submissions trend could not be loaded."
              onRetry={() => trendQuery.refetch()}
            />
          ) : trendQuery.isLoading ? (
            <PanelSkeleton height={280} label="Loading submissions trend" />
          ) : (
            <div className="h-[280px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendQuery.data?.series ?? []}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  accessibilityLayer
                >
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2F6F6A" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#2F6F6A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgb(var(--color-border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatShortDate}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: 'rgb(var(--color-ink-subtle))' }}
                    minTickGap={28}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: 'rgb(var(--color-ink-subtle))' }}
                    width={40}
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Submissions"
                    stroke="#2F6F6A"
                    strokeWidth={2}
                    strokeLinecap="round"
                    fill="url(#trendFill)"
                    dot={false}
                    activeDot={{
                      r: 4,
                      strokeWidth: 2,
                      stroke: 'rgb(var(--color-surface))',
                      fill: '#2F6F6A',
                    }}
                    animationDuration={900}
                    animationEasing="ease-out"
                    isAnimationActive={!prefersReducedMotion}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartPanel>

        <ChartPanel
          title="Status breakdown"
          description="Current pipeline by status."
        >
          {statsQuery.isError ? (
            <AdminErrorState
              compact
              title="Status data is unavailable"
              message="Status counts could not be loaded."
              onRetry={() => statsQuery.refetch()}
            />
          ) : statsQuery.isLoading ? (
            <PanelSkeleton height={280} label="Loading status breakdown" />
          ) : stats.total === 0 ? (
            <AdminEmptyState
              compact
              title="No submissions yet"
              message="Status distribution will appear after the first suggestion is received."
            />
          ) : (
            <>
              <div className="relative mx-auto h-[196px] w-full max-w-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart accessibilityLayer>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={92}
                      paddingAngle={2}
                      stroke="none"
                      isAnimationActive={!prefersReducedMotion}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<StatusTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold tabular-nums text-primary">
                    {stats.total}
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
                    Total
                  </span>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5">
                {statusData.map((entry) => {
                  const percent =
                    stats.total > 0
                      ? Math.round((entry.value / stats.total) * 100)
                      : 0;
                  return (
                    <li
                      key={entry.status}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="flex items-center gap-2 text-ink-muted">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: entry.color }}
                          aria-hidden="true"
                        />
                        {entry.name}
                      </span>
                      <span className="tabular-nums text-ink-subtle">
                        <span className="font-semibold text-primary">{entry.value}</span>
                        <span className="ml-1.5 text-xs">{percent}%</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </ChartPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <ChartPanel
          title="Suggestions by department"
          description="Workload distribution across departments."
          className="xl:col-span-2"
        >
          {departmentQuery.isError ? (
            <AdminErrorState
              compact
              title="Department data is unavailable"
              message="Department counts could not be loaded."
              onRetry={() => departmentQuery.refetch()}
            />
          ) : departmentQuery.isLoading ? (
            <PanelSkeleton height={320} label="Loading department chart" />
          ) : departmentRows.length === 0 ? (
            <AdminEmptyState
              compact
              title="No department activity"
              message="Department workload will appear as suggestions are routed."
            />
          ) : (
            <div className="h-[320px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentRows}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
                  barCategoryGap="22%"
                  accessibilityLayer
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgb(var(--color-border))"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: 'rgb(var(--color-ink-subtle))' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="short"
                    width={112}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: 'rgb(var(--color-ink-muted))' }}
                  />
                  <Tooltip
                    content={<DepartmentTooltip />}
                    cursor={{ fill: 'rgb(var(--color-surface-muted))' }}
                  />
                  <Bar
                    dataKey="count"
                    name="Suggestions"
                    fill="#0B2545"
                    radius={[0, 6, 6, 0]}
                    barSize={14}
                    animationDuration={900}
                    animationEasing="ease-out"
                    isAnimationActive={!prefersReducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartPanel>

        <section className="card-surface flex min-w-0 flex-col xl:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-0 sm:p-6 sm:pb-0">
            <div>
              <h2 className="text-base font-semibold text-primary">Recent suggestions</h2>
              <p className="mt-1 text-sm text-ink-muted">
                The five most recent submissions from residents.
              </p>
            </div>
            <Link
              to="/admin/suggestions"
              className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-700 transition-colors hover:text-accent-800"
            >
              View all
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 flex-1 overflow-x-auto">
            {recentQuery.isError ? (
              <div className="p-5 sm:p-6">
                <AdminErrorState
                  compact
                  title="Recent suggestions are unavailable"
                  message="The latest submissions could not be loaded."
                  onRetry={() => recentQuery.refetch()}
                />
              </div>
            ) : recentQuery.isLoading ? (
              <table className="w-full min-w-[520px]">
                <tbody>
                  <TableRowsSkeleton rows={5} columns={4} />
                </tbody>
              </table>
            ) : recentItems.length === 0 ? (
              <div className="p-5 sm:p-6">
                <AdminEmptyState
                  compact
                  title="No suggestions yet"
                  message="New resident submissions will appear here."
                />
              </div>
            ) : (
              <table className="table-zebra w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-y border-border bg-surface-muted/60 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    <th scope="col" className="px-5 py-2.5 font-semibold sm:px-6">
                      Suggestion
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Department
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-2.5 font-semibold sm:px-6">
                      Submitted
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentItems.map((suggestion) => (
                    <tr
                      key={suggestion.id}
                      onClick={() =>
                        navigate(`/admin/suggestions?open=${encodeURIComponent(suggestion.id)}`)
                      }
                      className="cursor-pointer transition-colors hover:bg-surface-muted"
                    >
                      <td className="px-5 py-3.5 sm:px-6">
                        <Link
                          to={`/admin/suggestions?open=${encodeURIComponent(suggestion.id)}`}
                          onClick={(event) => event.stopPropagation()}
                          className="line-clamp-1 block text-sm font-semibold text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2"
                        >
                          {suggestion.title}
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-xs text-ink-subtle">
                          {suggestion.submitterName || 'Anonymous resident'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-ink-muted">
                        {suggestion.department?.name
                          ? shortDepartment(suggestion.department.name)
                          : 'Unassigned'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={suggestion.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-sm text-ink-muted sm:px-6">
                        {formatDate(suggestion.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}
