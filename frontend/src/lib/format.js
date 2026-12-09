import { CATEGORIES } from './constants';

export const STATUS_META = {
  PENDING: {
    label: 'Pending',
    color: '#475569',
    background: '#F1F5F9',
    border: '#CBD5E1',
  },
  IN_REVIEW: {
    label: 'In Review',
    color: '#B45309',
    background: '#FEF6E7',
    border: '#F3D19A',
  },
  RESOLVED: {
    label: 'Resolved',
    color: '#15803D',
    background: '#EDF7F0',
    border: '#B7E1C3',
  },
  REJECTED: {
    label: 'Rejected',
    color: '#B42318',
    background: '#FDF0EF',
    border: '#F2BEB8',
  },
};

export const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const STATUS_CHART_COLORS = Object.fromEntries(
  Object.entries(STATUS_META).map(([status, meta]) => [status, meta.color]),
);

export function statusLabel(status) {
  return STATUS_META[status]?.label ?? status ?? 'Unknown';
}

export function categoryLabel(category) {
  return CATEGORIES.find((item) => item.value === category)?.label ?? category ?? 'Uncategorised';
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function shortDepartment(name = '') {
  return name.replace(/\s+Department$/i, '');
}

export function suggestionReference(suggestion) {
  if (!suggestion) return '—';
  const year = new Date(suggestion.createdAt).getFullYear();
  const suffix = String(suggestion.id ?? '').slice(-5).toUpperCase();
  return `DSB-${year}-${suffix || '00000'}`;
}
