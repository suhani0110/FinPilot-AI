import api from './api';

export async function createBudget(data) {
  const response = await api.post('/api/v1/budgets', data);
  return response.data;
}

export async function getBudgets() {
  const response = await api.get('/api/v1/budgets');
  return response.data;
}

export async function getBudgetById(id) {
  const response = await api.get(`/api/v1/budgets/${id}`);
  return response.data;
}

export async function updateBudget(id, data) {
  const response = await api.put(`/api/v1/budgets/${id}`, data);
  return response.data;
}

export async function deleteBudget(id) {
  const response = await api.delete(`/api/v1/budgets/${id}`);
  return response.data;
}
