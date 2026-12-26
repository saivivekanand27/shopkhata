import { apiRequest } from './client';

export const transactionsApi = {
  list: (date) => apiRequest('/api/transactions', { query: { date } }),
  create: (body) =>
    apiRequest('/api/transactions', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) =>
    apiRequest(`/api/transactions/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
};
