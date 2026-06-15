import api from './client';

export const roleRequestAPI = {
  create: async (data) => {
    const response = await api.post('/role-requests', data);
    return response.data;
  },

  getMyRequests: async () => {
    const response = await api.get('/role-requests/my-requests');
    return response.data;
  },

  getAll: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/role-requests', { params });
    return response.data;
  },

  approve: async (id, comment) => {
    const response = await api.put(`/role-requests/${id}/approve`, { admin_comment: comment });
    return response.data;
  },

  reject: async (id, comment) => {
    const response = await api.put(`/role-requests/${id}/reject`, { admin_comment: comment });
    return response.data;
  },
};
