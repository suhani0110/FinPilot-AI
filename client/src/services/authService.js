import api from './api';

export async function registerUser(data) {
  const response = await api.post('/api/v1/auth/register', data);
  return response.data;
}

export async function loginUser(data) {
  const response = await api.post('/api/v1/auth/login', data);
  return response.data;
}

export async function getProfile() {
  const response = await api.get('/api/v1/users/profile');
  return response.data;
}
