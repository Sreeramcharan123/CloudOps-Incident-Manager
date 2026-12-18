export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const CATEGORIES = [
  'Infrastructure',
  'Database',
  'Network',
  'Application',
  'Security',
  'Storage',
  'CI/CD',
  'Other',
];

/**
 * Format an ISO timestamp into a readable local date & time string.
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
