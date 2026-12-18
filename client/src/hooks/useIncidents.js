import { useCallback, useEffect, useState } from 'react';
import {
  deleteIncident,
  getIncidents,
  getIncidentStats,
} from '../services/incidentService';

const DEFAULT_STATS = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
};

/**
 * Manage dashboard incidents list, summary counts, loading/error state, and deletions.
 */
export function useIncidents({ search = '', status = '', priority = '' } = {}) {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const refresh = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      setLoading(true);
      setError('');

      try {
        const [listData, statsData] = await Promise.all([
          getIncidents({ search, status, priority }),
          getIncidentStats(),
        ]);

        if (!active) return;
        setIncidents(listData);
        setStats(statsData);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load incidents.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      active = false;
    };
  }, [search, status, priority, reloadToken]);

  const removeIncident = useCallback(
    async (id) => {
      await deleteIncident(id);
      refresh();
    },
    [refresh]
  );

  return {
    incidents,
    stats,
    loading,
    error,
    refresh,
    removeIncident,
  };
}
