import { Link, useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import IncidentForm from '../components/IncidentForm';
import { createIncident } from '../services/incidentService';

export default function CreateIncidentPage({ onMenuClick }) {
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    const created = await createIncident(payload);
    navigate(`/incidents/${created._id}`);
  };

  return (
    <div className="page-container">
      <TopBar
        title="Report New Incident"
        subtitle="Log a technical issue for triage and assignment"
        onMenuClick={onMenuClick}
        action={
          <Link to="/" className="btn btn-secondary">
            Back to Dashboard
          </Link>
        }
      />

      <main className="page-content page-content--narrow">
        <IncidentForm
          submitLabel="Create Incident"
          onSubmit={handleCreate}
          onCancel={() => navigate('/')}
        />
      </main>
    </div>
  );
}
