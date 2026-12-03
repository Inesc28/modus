import axios from 'axios';

export const TOKEN_KEY = 'modus_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('modus:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  register: (credentials) => api.post('/auth/register', credentials),
  login: (credentials) => api.post('/auth/login', credentials),
  me: () => api.get('/auth/me'),
};

export const subjectsApi = {
  list: () => api.get('/subjects'),
  create: (subject) => api.post('/subjects', subject),
};

export const tasksApi = {
  create: (task) => api.post('/tasks', task),
  prioritized: (params) => api.get('/tasks/prioritized', { params }),
  detail: (taskId) => api.get(`/tasks/${taskId}`),
};

export const scheduleApi = {
  list: () => api.get('/schedule'),
  create: (block) => api.post('/schedule', block),
  update: (blockId, block) => api.put(`/schedule/${blockId}`, block),
  remove: (blockId) => api.delete(`/schedule/${blockId}`),
  summary: () => api.get('/schedule/summary'),
};

export const aiApi = {
  recommendMethod: (payload) => api.post('/ai/recommend-method', payload),
};

export default api;
