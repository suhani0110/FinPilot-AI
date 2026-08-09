import api from './api';

export async function getFinancialInsights() {
  const response = await api.get('/api/v1/ai/insights');
  return response.data;
}

export async function chatWithAI(message) {
  const response = await api.post('/api/v1/ai/chat', { message });
  return response.data;
}
