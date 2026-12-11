import axios from 'axios';

const apiClient = axios.create({
  baseURL: typeof window !== 'undefined' && window.NOMADICO_API_URL
    ? window.NOMADICO_API_URL
    : '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

let csrfToken = null;

export const fetchCsrfToken = async () => {
  const response = await apiClient.get('/auth/csrf');
  csrfToken = response.data.token;
  return csrfToken;
};

export const normalizeApiError = (error) => {
  const response = error.response;
  const data = response?.data;
  let message = response
    ? 'La solicitud al servidor no pudo completarse.'
    : 'No fue posible conectar con el servidor.';

  if (data?.details && Object.keys(data.details).length > 0) {
    message = Object.entries(data.details).map(([field, detail]) => `${field}: ${detail}`).join(' | ');
  } else if (typeof data === 'string') {
    message = data;
  } else if (data) {
    message = data.message || data.detail || data.title || data.error || message;
  }

  const apiError = new Error(response ? `${message} (HTTP ${response.status})` : message);
  apiError.status = response?.status;
  apiError.response = response;
  return apiError;
};

apiClient.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();
  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    if (!csrfToken) await fetchCsrfToken();
    config.headers['X-CSRF-TOKEN'] = csrfToken;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error)),
);

export default apiClient;