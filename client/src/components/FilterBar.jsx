import { PRIORITIES, STATUSES } from '../constants/incidents';

/**
 * Search by title + filter by status and priority controls.
 */
export default function FilterBar({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onReset,
}) {
  const hasFilters = Boolean(search || status || priority);

  return (
    <section className="filter-bar" aria-label="Search and filter incidents">
      <div className="search-field">
        <span className="search-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path
              d="M20 20l-3.5-3.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <input
          type="search"
          className="form-input search-input"
          placeholder="Search incidents by title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search incidents by title"
        />
        {search && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search query"
          >
            ×
          </button>
        )}
      </div>

      <div className="filter-controls">
        <select
          className="form-select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All Priorities</option>
          {PRIORITIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          disabled={!hasFilters}
        >
          Clear Filters
        </button>
      </div>
    </section>
  );
}
