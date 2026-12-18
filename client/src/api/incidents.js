import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export async function getIncidents(params) {
  const response = await api.get('/incidents', { params });
  return response.data;
}

export async function getIncident(id) {
  const response = await api.get(`/incidents/${id}`);
  return response.data;
}

export async function createIncident(data) {
  const response = await api.post('/incidents', data);
  return response.data;
}

export async function updateIncident(id, data) {
  const response = await api.put(`/incidents/${id}`, data);
  return response.data;
}

export async function deleteIncident(id) {
  const response = await api.delete(`/incidents/${id}`);
  return response.data;
}

export async function addUpdate(id, message) {
  const response = await api.post(`/incidents/${id}/updates`, { message });
  return response.data;
}

export async function getStats() {
  const response = await api.get('/incidents/stats');
  return response.data;
}
