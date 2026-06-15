import api from './client';

export const userAPI = {
  getAll: async (role) => {
    const params = role ? { role } : {};
    const response = await api.get('/users', { params });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },
};
