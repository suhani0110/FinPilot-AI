import api from './api';

export async function getTransactions() {
  const response = await api.get('/api/v1/transactions');
  return response.data;
}

export async function createTransaction(data) {
  const response = await api.post('/api/v1/transactions', data);
  return response.data;
}

export async function updateTransaction(id, data) {
  const response = await api.put(`/api/v1/transactions/${id}`, data);
  return response.data;
}

export async function deleteTransaction(id) {
  const response = await api.delete(`/api/v1/transactions/${id}`);
  return response.data;
}

export async function getTransaction(id) {
  const response = await api.get(`/api/v1/transactions/${id}`);
  return response.data;
}
