import { apiRequest } from './client';

export const summaryApi = {
  get: (date) => apiRequest('/api/summary', { query: { date } })
};
