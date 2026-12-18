import { Link } from 'react-router-dom';

/**
 * Sticky page header with mobile drawer toggle and primary "+ Report Incident" CTA.
 */
export default function TopBar({ title, subtitle, onMenuClick, action }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6h16M4 12h16M4 18h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-actions">
        {action}
        <Link to="/incidents/new" className="btn btn-primary">
          + Report Incident
        </Link>
      </div>
    </header>
  );
}
