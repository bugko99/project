import api from './client';

export const notificationAPI = {
  getAll: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.put('/notifications/read-all');
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/notifications', data);
    return response.data;
  },

  triggerAuto: async () => {
    const response = await api.post('/notifications/trigger-auto');
    return response.data;
  },

  getSettings: async () => {
    const response = await api.get('/notifications/settings');
    return response.data;
  },

  updateSettings: async (data) => {
    const response = await api.put('/notifications/settings', data);
    return response.data;
  },
};
