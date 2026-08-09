import api from './api';

export async function getDashboardSummary() {
  const response = await api.get('/api/v1/dashboard/summary');
  return response.data;
}

export async function getMonthlyAnalytics() {
  const response = await api.get('/api/v1/dashboard/monthly');
  return response.data;
}

export async function getCategoryAnalytics() {
  const response = await api.get('/api/v1/dashboard/categories');
  return response.data;
}
