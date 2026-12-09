import { CheckCircle2, Clock3, Eye, Loader2, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    icon: Clock3,
    classes: 'bg-status-pending-bg text-status-pending ring-status-pending/20',
  },
  review: {
    label: 'In Review',
    icon: Eye,
    classes: 'bg-status-review-bg text-status-review ring-status-review/20',
  },
  progress: {
    label: 'In Progress',
    icon: Loader2,
    classes: 'bg-status-progress-bg text-status-progress ring-status-progress/20',
  },
  resolved: {
    label: 'Resolved',
    icon: CheckCircle2,
    classes: 'bg-status-resolved-bg text-status-resolved ring-status-resolved/20',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    classes: 'bg-status-rejected-bg text-status-rejected ring-status-rejected/20',
  },
};

const STATUS_ALIASES = {
  PENDING: 'pending',
  IN_REVIEW: 'review',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
  IN_PROGRESS: 'progress',
  UNDER_REVIEW: 'review',
};

export default function StatusBadge({ status }) {
  const key = STATUS_ALIASES[status] ?? status;
  const config = STATUS_CONFIG[key] ?? STATUS_CONFIG.pending;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {config.label}
    </span>
  );
}
