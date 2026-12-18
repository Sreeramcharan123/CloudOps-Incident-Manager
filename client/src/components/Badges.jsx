function toSlug(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge-priority badge-priority--${toSlug(priority)}`}>
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge-status badge-status--${toSlug(status)}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
