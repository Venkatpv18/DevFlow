import axios from 'axios';

const http = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfToken;
const csrfExemptPaths = ['/auth/login', '/auth/register'];
const unsafeMethods = new Set(['post', 'put', 'patch', 'delete']);

http.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();
  const url = config.url || '';

  if (!unsafeMethods.has(method) || csrfExemptPaths.some((path) => url.endsWith(path))) {
    return config;
  }

  if (!csrfToken) {
    const response = await http.get('/auth/csrf');
    csrfToken = response.data.data.token;
  }

  config.headers.set('X-CSRF-Token', csrfToken);
  return config;
});

http.interceptors.response.use((response) => {
  if (
    response.config.url?.endsWith('/auth/login')
    || response.config.url?.endsWith('/auth/register')
    || response.config.url?.endsWith('/auth/logout')
  ) {
    csrfToken = undefined;
  }
  return response;
}, (error) => {
  if (error.response?.status === 403) {
    csrfToken = undefined;
  }
  return Promise.reject(error);
});

export default http;
