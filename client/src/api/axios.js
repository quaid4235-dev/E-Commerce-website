import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onUnauthorizedCallback = null;

export const registerUnauthorizedHandler = (handler) => {
  onUnauthorizedCallback = handler;
};

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('codealpha_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';

    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem('codealpha_token');
      if (typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback();
      }
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Unable to connect to the server. Please check your connection.'
        : error.message || 'An unexpected error occurred.');

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.errors = error.response?.data?.errors || [];
    normalizedError.originalError = error;

    return Promise.reject(normalizedError);
  }
);

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
export default axiosInstance;
