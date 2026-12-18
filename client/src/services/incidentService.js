import apiClient from './apiClient';

/**
 * Check Express backend and database health.
 */
export async function checkHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

/**
 * Fetch aggregated incident counts for dashboard KPI cards.
 */
export async function getIncidentStats() {
  const { data } = await apiClient.get('/incidents/stats');
  return data.data;
}

/**
 * Fetch incidents matching optional title search, status, and priority filters.
 */
export async function getIncidents({ search = '', status = '', priority = '' } = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (status) params.status = status;
  if (priority) params.priority = priority;

  const { data } = await apiClient.get('/incidents', { params });
  return data.data;
}

/**
 * Fetch a single incident by ID.
 */
export async function getIncidentById(id) {
  const { data } = await apiClient.get(`/incidents/${id}`);
  return data.data;
}

/**
 * Create a new incident record.
 */
export async function createIncident(payload) {
  const { data } = await apiClient.post('/incidents', payload);
  return data.data;
}

/**
 * Update an existing incident record.
 */
export async function updateIncident(id, payload) {
  const { data } = await apiClient.put(`/incidents/${id}`, payload);
  return data.data;
}

/**
 * Delete an incident record by ID.
 */
export async function deleteIncident(id) {
  const { data } = await apiClient.delete(`/incidents/${id}`);
  return data;
}
