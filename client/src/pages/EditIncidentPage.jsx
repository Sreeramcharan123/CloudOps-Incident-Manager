import { Link, useNavigate, useParams } from 'react-router-dom';
import TopBar from '../components/TopBar';
import IncidentForm from '../components/IncidentForm';
import { ErrorBanner, LoadingState } from '../components/StateFeedback';
import { useIncident } from '../hooks/useIncident';
import { updateIncident } from '../services/incidentService';

export default function EditIncidentPage({ onMenuClick }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { incident, loading, error, refresh } = useIncident(id);

  const handleUpdate = async (payload) => {
    await updateIncident(id, payload);
    navigate(`/incidents/${id}`);
  };

  return (
    <div className="page-container">
      <TopBar
        title="Edit Incident"
        subtitle="Update severity, ownership, status, or incident details"
        onMenuClick={onMenuClick}
        action={
          <Link to={`/incidents/${id}`} className="btn btn-secondary">
            Back to Details
          </Link>
        }
      />

      <main className="page-content page-content--narrow">
        <ErrorBanner message={error} onRetry={refresh} />

        {loading ? (
          <LoadingState message="Loading incident details..." />
        ) : incident ? (
          <IncidentForm
            initialValues={incident}
            submitLabel="Save Changes"
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/incidents/${id}`)}
          />
        ) : null}
      </main>
    </div>
  );
}
