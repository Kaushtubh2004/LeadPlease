import axios from 'axios';

// Backend base URL. Set VITE_API_URL in frontend/.env for production.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({ baseURL });

export async function submitLead(payload) {
  const { data } = await api.post('/api/leads', payload);
  return data;
}

export async function fetchAnalytics() {
  const { data } = await api.get('/api/analytics');
  return data;
}

export async function fetchLeads() {
  const { data } = await api.get('/api/leads');
  return data.leads;
}
