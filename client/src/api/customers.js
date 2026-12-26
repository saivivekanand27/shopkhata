import { apiRequest } from './client';

export const customersApi = {
  list: () => apiRequest('/api/customers'),
  get: (id) => apiRequest(`/api/customers/${id}`),
  create: (body) => apiRequest('/api/customers', { method: 'POST', body: JSON.stringify(body) })
};
