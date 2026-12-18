import { Link } from 'react-router-dom';
import { formatDateTime } from '../constants/incidents';
import { PriorityBadge, StatusBadge } from './Badges';

/**
 * Responsive incident table with desktop grid and mobile stacked card cells.
 */
export default function IncidentTable({ incidents, onRequestDelete }) {
  return (
    <div className="table-card">
      <div className="table-responsive">
        <table className="incident-table">
          <thead>
            <tr>
              <th>Incident</th>
              <th>Service & Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Updated</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => (
              <tr key={incident._id}>
                <td data-label="Incident">
                  <Link
                    to={`/incidents/${incident._id}`}
                    className="incident-title-link"
                  >
                    {incident.title}
                  </Link>
                  <div className="incident-subtext">
                    Created {formatDateTime(incident.createdAt)}
                  </div>
                </td>
                <td data-label="Service & Category">
                  <div className="cell-strong">{incident.serviceName}</div>
                  <div className="incident-subtext">{incident.category}</div>
                </td>
                <td data-label="Priority">
                  <PriorityBadge priority={incident.priority} />
                </td>
                <td data-label="Status">
                  <StatusBadge status={incident.status} />
                </td>
                <td data-label="Assigned To">
                  <span className="assignee-chip">
                    {incident.assignedTo || 'Unassigned'}
                  </span>
                </td>
                <td data-label="Updated" className="cell-muted">
                  {formatDateTime(incident.updatedAt)}
                </td>
                <td data-label="Actions" className="td-actions">
                  <div className="row-actions">
                    <Link
                      to={`/incidents/${incident._id}`}
                      className="btn btn-ghost btn-sm"
                    >
                      View
                    </Link>
                    <Link
                      to={`/incidents/${incident._id}/edit`}
                      className="btn btn-secondary btn-sm"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => onRequestDelete(incident)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
