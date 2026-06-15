import api from './client';

export const dashboardAPI = {
  getStats: async (filters) => {
    const response = await api.get('/dashboard/stats', { params: filters });
    return response.data;
  },

  getReportSubmissions: async (year) => {
    const response = await api.get('/dashboard/report-submissions', { params: { year } });
    return response.data;
  },

  getProjectStatus: async (filters) => {
    const response = await api.get('/dashboard/project-status', { params: filters });
    return response.data;
  },

  getUserSummary: async () => {
    const response = await api.get('/dashboard/user-summary');
    return response.data;
  },

  getProjects: async (filters) => {
    const response = await api.get('/dashboard/projects', { params: filters });
    return response.data;
  },

  getFilterOptions: async () => {
    const response = await api.get('/dashboard/filter-options');
    return response.data;
  },

  getGuestStats: async (filters) => {
    const response = await api.get('/dashboard/guest-stats', { params: filters });
    return response.data;
  },

  getGuestProjects: async (filters) => {
    const response = await api.get('/dashboard/guest-projects', { params: filters });
    return response.data;
  },

  getAllProjects: async () => {
    const response = await api.get('/projects');
    return response.data;
  },

  updateNotificationSettings: async (projectId, data) => {
    const response = await api.put(`/projects/${projectId}/notification-settings`, data);
    return response.data;
  },
};
