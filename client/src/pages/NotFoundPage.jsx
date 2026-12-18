import { Link } from 'react-router-dom';
import TopBar from '../components/TopBar';

export default function NotFoundPage({ onMenuClick }) {
  return (
    <div className="page-container">
      <TopBar
        title="Page Not Found"
        subtitle="The requested CloudOps route does not exist"
        onMenuClick={onMenuClick}
      />
      <main className="page-content">
        <div className="state-box">
          <h2 className="state-title">404 — Route Not Found</h2>
          <p className="state-description">
            Check the URL or return to the Operations Dashboard.
          </p>
          <Link to="/" className="btn btn-primary">
            Return to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
