import api from './client';

export const researcherAPI = {
  getStats: async (filters) => {
    const response = await api.get('/researcher/stats', { params: filters });
    return response.data;
  },

  getProjectStatus: async (filters) => {
    const response = await api.get('/researcher/project-status', { params: filters });
    return response.data;
  },

  getProjectsWithTimeline: async (filters) => {
    const response = await api.get('/researcher/with-timeline', { params: filters });
    return response.data;
  },

  getFilterOptions: async () => {
    const response = await api.get('/researcher/filter-options');
    return response.data;
  },
};
