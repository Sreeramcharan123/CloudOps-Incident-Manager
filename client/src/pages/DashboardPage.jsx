import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import SummaryCards from '../components/SummaryCards';
import FilterBar from '../components/FilterBar';
import IncidentTable from '../components/IncidentTable';
import ConfirmModal from '../components/ConfirmModal';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
} from '../components/StateFeedback';
import { useDebounce } from '../hooks/useDebounce';
import { useIncidents } from '../hooks/useIncidents';

/**
 * Operations dashboard and incident directory page.
 */
export default function DashboardPage({
  onMenuClick,
  showSummary = true,
  pageTitle = 'Operations Dashboard',
  pageSubtitle = 'Monitor, triage, and resolve CloudOps technical incidents',
}) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const debouncedSearch = useDebounce(search, 250);
  const { incidents, stats, loading, error, refresh, removeIncident } =
    useIncidents({
      search: debouncedSearch,
      status,
      priority,
    });

  const hasFilters = Boolean(search || status || priority);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await removeIncident(deleteTarget._id);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete incident.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <TopBar
        title={pageTitle}
        subtitle={pageSubtitle}
        onMenuClick={onMenuClick}
        action={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={refresh}
            disabled={loading}
          >
            Refresh
          </button>
        }
      />

      <main className="page-content">
        {showSummary && (
          <SummaryCards
            stats={stats}
            activeStatus={status}
            onSelectStatus={setStatus}
          />
        )}

        <FilterBar
          search={search}
          status={status}
          priority={priority}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onPriorityChange={setPriority}
          onReset={handleResetFilters}
        />

        <ErrorBanner message={error} onRetry={refresh} />

        {loading ? (
          <LoadingState message="Fetching live incident data..." />
        ) : error && incidents.length === 0 ? null : incidents.length === 0 ? (
          hasFilters ? (
            <EmptyState
              title="No matching incidents"
              description="No incidents match your current search or filter selection."
              actionLabel="Clear Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <EmptyState
              title="No incidents reported yet"
              description="Your CloudOps queue is currently clear. Report an incident to start tracking."
              actionLabel="+ Report Incident"
              onAction={() => navigate('/incidents/new')}
            />
          )
        ) : (
          <IncidentTable
            incidents={incidents}
            onRequestDelete={(incident) => {
              setDeleteError('');
              setDeleteTarget(incident);
            }}
          />
        )}
      </main>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Incident"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        isDeleting={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteTarget(null);
            setDeleteError('');
          }
        }}
      />
    </div>
  );
}
