import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('adrde-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function apiGet(path) {
  const response = await api.get(path);
  return response.data;
}

export async function apiPost(path, body, config) {
  const response = await api.post(path, body, config);
  return response.data;
}

export async function apiPut(path, body) {
  const response = await api.put(path, body);
  return response.data;
}

export async function apiPatch(path, body) {
  const response = await api.patch(path, body);
  return response.data;
}

export async function apiDelete(path) {
  const response = await api.delete(path);
  return response.data;
}
