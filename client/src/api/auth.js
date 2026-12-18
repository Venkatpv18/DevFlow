
import http from './http.js';

export async function registerUser(data) {
  const response = await http.post('/auth/register', data);
  return response.data.data.user;
}

export async function loginUser(data) {
  const response = await http.post('/auth/login', data);
  return response.data.data.user;
}

export async function getCurrentUser() {
  const response = await http.get('/auth/me');
  return response.data.data.user;
}

export async function logoutUser() {
  await http.post('/auth/logout');
}
