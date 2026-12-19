import axios from 'axios';

const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    // If envUrl is a remote public production URL (e.g. on Render/Railway), use it
    if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1')) {
      return envUrl;
    }
    // Only use LAN port-4000 convenience fallback in Vite development mode
    if (import.meta.env.DEV) {
      return `http://${window.location.hostname}:4000/api`;
    }
    // In production, prefer same-origin /api if VITE_API_BASE_URL was omitted
    return '/api';
  }
  return envUrl || 'http://localhost:4000/api';
};

export const API_BASE_URL = getApiBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('orderwise_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Single-flight refresh state to avoid concurrent refresh storms
let refreshPromise = null;

// Response interceptor to normalize responses, attempt silent refresh, and handle 401s
apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config || {};
    const url = originalRequest.url || '';
    const isAuthEndpoint =
      url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/refresh');

    // Attempt one-time token refresh on 401 if a refresh token is available
    if (status === 401 && !isAuthEndpoint && !originalRequest._retry) {
      const refreshToken = localStorage.getItem('orderwise_refresh_token');
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
              .then((res) => res.data?.data?.token || res.data?.token || null)
              .finally(() => {
                refreshPromise = null;
              });
          }
          const newToken = await refreshPromise;
          if (newToken) {
            localStorage.setItem('orderwise_token', newToken);
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          }
        } catch {
          // Fall through to logout below
        }
      }

      localStorage.removeItem('orderwise_token');
      localStorage.removeItem('orderwise_refresh_token');
      localStorage.removeItem('orderwise_user');
      window.dispatchEvent(new CustomEvent('orderwise:unauthorized'));
    }

    const errorData = error.response?.data || {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error.message || 'Network request failed',
      },
    };

    return Promise.reject(errorData);
  }
);

export default apiClient;

