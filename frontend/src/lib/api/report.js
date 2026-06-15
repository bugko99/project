import api from './client';

export const reportAPI = {
  submit: async (formData) => {
    const response = await api.post('/reports', formData, {
      headers: { 'Content-Type': undefined },
    });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/reports/${id}`);
    return response.data;
  },

  getAll: async (filters = {}) => {
    const response = await api.get('/reports', { params: filters });
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/reports/stats');
    return response.data;
  },

  getActivity: async () => {
    const response = await api.get('/reports/activity');
    return response.data;
  },

  adminReview: async (id, status, comment, additionalData = {}) => {
    const response = await api.put(`/reports/${id}/admin-review`, { status, comment, ...additionalData });
    return response.data;
  },

  syncCompletedProjects: async () => {
    const response = await api.post('/reports/sync-completed-projects');
    return response.data;
  },

  update: async (id, formData) => {
    const response = await api.put(`/reports/${id}`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return response.data;
  },

  cancel: async (id) => {
    const response = await api.put(`/reports/${id}/cancel`);
    return response.data;
  },
};
