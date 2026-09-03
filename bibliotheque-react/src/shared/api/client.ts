import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_URL,
});

// Auth interceptor — attach token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwtToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — detect backend offline
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const isOffline = status === 0 || [502, 503, 504].includes(status);

    if (isOffline) {
      window.dispatchEvent(new CustomEvent('backend-offline', { detail: true }));
    }

    if (status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }

    throw error;
  }
);

export { API_URL };
export default apiClient;
