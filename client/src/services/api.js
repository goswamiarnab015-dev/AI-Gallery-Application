import axios from 'axios';
import { API_URL, TOKEN_KEY } from '@/utils/constants';

const api = axios.create({ baseURL: API_URL, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    // Attach the custom header required by your backend authMiddleware
    config.headers['x-user-id'] = token;
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;

    // Expired / invalid session → sign the user out.
    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:logout'));
    }

    let message = error.response?.data?.message || error.response?.data?.error;
    if (!message) {
      if (error.code === 'ECONNABORTED') message = 'The server took too long to respond. Please try again.';
      else if (!error.response) message = 'Unable to reach the server. Please check that the backend is running.';
      else message = error.message || 'Request failed';
    }

    const err = new Error(message);
    err.status = status;
    return Promise.reject(err);
  }
);

export default api;
