import { apiRequest } from './client';

export const closingApi = {
  get: (date) => apiRequest(`/api/closing/${date}`),
  create: (body) =>
    apiRequest('/api/closing', { method: 'POST', body: JSON.stringify(body) })
};
