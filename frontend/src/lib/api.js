import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}

const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('odoo_token') : null;
if (stored) setAuthToken(stored);

export async function login(credentials) {
  const { data } = await api.post('/login', credentials);
  return data;
}

export async function getPartners(search = '') {
  const { data } = await api.get('/partners', { params: { search } });
  return data.data;
}

export async function getProducts(search = '') {
  const { data } = await api.get('/products', { params: { search } });
  return data.data;
}

export async function getOrders() {
  const { data } = await api.get('/orders');
  return data.data;
}

export async function createOrder(payload) {
  const { data } = await api.post('/orders', payload);
  return data;
}
