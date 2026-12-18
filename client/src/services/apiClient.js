import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL?.trim() || '/api';

const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Normalize Axios / backend errors into a consistent Error shape with field details.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const responseData = error.response?.data;
    const message =
      responseData?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please verify the API server is running.'
        : 'Unable to reach the CloudOps API server. Please ensure the backend is running.');

    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status;
    normalizedError.errors = Array.isArray(responseData?.errors)
      ? responseData.errors
      : [];

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
