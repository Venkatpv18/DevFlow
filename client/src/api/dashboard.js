import http from './http.js';

export async function getDashboardSummary() {
  const response = await http.get('/dashboard/summary');
  return response.data.data.summary;
}