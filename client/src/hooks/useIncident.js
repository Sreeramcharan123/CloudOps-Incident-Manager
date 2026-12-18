import { useCallback, useEffect, useState } from 'react';
import { getIncidentById } from '../services/incidentService';

/**
 * Fetch and track a single incident by ID.
 */
export function useIncident(id) {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const refresh = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadIncident() {
      setLoading(true);
      setError('');

      try {
        const data = await getIncidentById(id);
        if (!active) return;
        setIncident(data);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load incident details.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadIncident();

    return () => {
      active = false;
    };
  }, [id, reloadToken]);

  return {
    incident,
    loading,
    error,
    refresh,
  };
}
