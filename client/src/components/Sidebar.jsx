import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { checkHealth } from '../services/incidentService';

/**
 * Dark navy SaaS navigation sidebar with mobile drawer support and live API health status.
 */
export default function Sidebar({ isOpen, onClose }) {
  const [health, setHealth] = useState({ state: 'checking', database: 'checking' });

  const verifyApiHealth = async () => {
    setHealth((prev) => ({ ...prev, state: 'checking' }));
    try {
      const data = await checkHealth();
      const dbStatus = data.database || 'unknown';
      setHealth({
        state: dbStatus === 'connected' ? 'online' : 'degraded',
        database: dbStatus,
      });
    } catch {
      setHealth({ state: 'offline', database: 'unreachable' });
    }
  };

  useEffect(() => {
    verifyApiHealth();
  }, []);

  const navClass = ({ isActive }) =>
    `sidebar-link${isActive ? ' sidebar-link--active' : ''}`;

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar${isOpen ? ' sidebar--open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L3 7v10l9 5 9-5V7l-9-5z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 8v5m0 3h.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <div className="brand-name">CloudOps</div>
              <div className="brand-sub">Incident Manager</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Operations</div>
          <NavLink to="/" end className={navClass} onClick={onClose}>
            <span className="nav-dot" aria-hidden="true" />
            Dashboard
          </NavLink>
          <NavLink to="/incidents" end className={navClass} onClick={onClose}>
            <span className="nav-dot" aria-hidden="true" />
            All Incidents
          </NavLink>
          <NavLink to="/incidents/new" className={navClass} onClick={onClose}>
            <span className="nav-dot" aria-hidden="true" />
            Report Incident
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="health-pill"
            onClick={verifyApiHealth}
            title="Click to re-check API health"
          >
            <span
              className={`health-indicator health-indicator--${health.state}`}
            />
            <span className="health-text">
              <span className="health-title">
                API:{' '}
                {health.state === 'online'
                  ? 'Connected'
                  : health.state === 'degraded'
                    ? 'Connected (DB Down)'
                    : health.state === 'checking'
                      ? 'Checking...'
                      : 'Offline'}
              </span>
              <span className="health-meta">DB: {health.database}</span>
            </span>
          </button>
          <div className="sidebar-org">Frigga Cloud Labs</div>
        </div>
      </aside>
    </>
  );
}
