import api from './client';

const getFormDataConfig = (data) => (
  data instanceof FormData ? { headers: { 'Content-Type': undefined } } : {}
);

export const projectAPI = {
  getAll: async () => {
    const response = await api.get('/projects');
    return response.data;
  },

  create: async (data) => {
    const config = getFormDataConfig(data);
    const response = await api.post('/projects', data, config);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  update: async (id, data) => {
    const config = getFormDataConfig(data);
    const response = await api.put(`/projects/${id}`, data, config);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  approve: async (id, expertIds) => {
    const response = await api.put(`/projects/${id}/approve`, { expertIds });
    return response.data;
  },

  reject: async (id, formData) => {
    const response = await api.put(`/projects/${id}/reject`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return response.data;
  },

  setCollectionDate: async (id, date) => {
    const response = await api.put(`/projects/${id}/collection`, { collection_date: date });
    return response.data;
  },

  markCollected: async (id) => {
    const response = await api.put(`/projects/${id}/collected`);
    return response.data;
  },

  collectedProjects: async (data) => {
    const response = await api.put('/projects/collected-projects', data);
    return response.data;
  },

  receiveProjects: async (data) => {
    const response = await api.put('/projects/receive-projects', data);
    return response.data;
  },

  reviewProjects: async (data) => {
    const response = await api.put('/projects/review-projects', data);
    return response.data;
  },
};
