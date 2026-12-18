import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TopBar from '../components/TopBar';
import ConfirmModal from '../components/ConfirmModal';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { formatDateTime } from '../constants/incidents';
import { useIncident } from '../hooks/useIncident';
import { deleteIncident, updateIncident } from '../services/incidentService';

export default function IncidentDetailsPage({ onMenuClick }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { incident, loading, error, refresh } = useIncident(id);

  const [statusUpdating, setStatusUpdating] = useState(false);
  const [actionError, setActionError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleQuickStatus = async (nextStatus) => {
    if (!incident || incident.status === nextStatus) return;
    setStatusUpdating(true);
    setActionError('');
    try {
      await updateIncident(id, { status: nextStatus });
      refresh();
    } catch (err) {
      setActionError(err.message || 'Failed to update incident status.');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteIncident(id);
      navigate('/');
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete incident.');
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <TopBar
        title="Incident Details"
        subtitle="Full technical record, timeline, and remediation actions"
        onMenuClick={onMenuClick}
        action={
          <Link to="/" className="btn btn-secondary">
            Back to Dashboard
          </Link>
        }
      />

      <main className="page-content page-content--narrow">
        <ErrorBanner message={error} onRetry={refresh} />
        <ErrorBanner message={actionError} />

        {loading ? (
          <LoadingState message="Loading incident record..." />
        ) : incident ? (
          <article className="details-card">
            <div className="details-header">
              <div>
                <div className="details-badges">
                  <PriorityBadge priority={incident.priority} />
                  <StatusBadge status={incident.status} />
                </div>
                <h2 className="details-title">{incident.title}</h2>
                <p className="details-id">Incident ID: {incident._id}</p>
              </div>

              <div className="details-actions">
                {incident.status === 'Open' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleQuickStatus('In Progress')}
                    disabled={statusUpdating}
                  >
                    {statusUpdating ? 'Updating...' : 'Start Progress'}
                  </button>
                )}
                {incident.status !== 'Resolved' && (
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() => handleQuickStatus('Resolved')}
                    disabled={statusUpdating}
                  >
                    {statusUpdating ? 'Updating...' : 'Mark Resolved'}
                  </button>
                )}
                <Link
                  to={`/incidents/${incident._id}/edit`}
                  className="btn btn-primary"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={() => {
                    setDeleteError('');
                    setShowDeleteModal(true);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="details-meta-grid">
              <div className="meta-item">
                <span className="meta-label">Service Name</span>
                <span className="meta-value">{incident.serviceName}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Category</span>
                <span className="meta-value">{incident.category}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Assigned To</span>
                <span className="meta-value">
                  {incident.assignedTo || 'Unassigned'}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Priority</span>
                <span className="meta-value">{incident.priority}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Created At</span>
                <span className="meta-value">
                  {formatDateTime(incident.createdAt)}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Last Updated</span>
                <span className="meta-value">
                  {formatDateTime(incident.updatedAt)}
                </span>
              </div>
            </div>

            <div className="details-section">
              <h3 className="details-section-title">Description</h3>
              <p className="details-description">{incident.description}</p>
            </div>
          </article>
        ) : null}
      </main>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Incident"
        message={
          incident
            ? `Are you sure you want to permanently delete "${incident.title}"? This action cannot be undone.`
            : ''
        }
        isDeleting={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setShowDeleteModal(false);
            setDeleteError('');
          }
        }}
      />
    </div>
  );
}
