import api from './client';

const getFormDataConfig = (data) => (
  data instanceof FormData ? { headers: { 'Content-Type': undefined } } : {}
);

export const expertAPI = {
  getStats: async () => {
    const response = await api.get('/expert/stats');
    return response.data;
  },

  getScoreChart: async (filters) => {
    const response = await api.get('/expert/score-chart', { params: filters });
    return response.data;
  },

  getReviewHistory: async () => {
    const response = await api.get('/expert/review-history');
    return response.data;
  },

  getProjects: async (filters) => {
    const response = await api.get('/expert/projects', { params: filters });
    return response.data;
  },

  reviewReport: async (data) => {
    const config = getFormDataConfig(data);
    const response = await api.post('/expert/review-report', data, config);
    return response.data;
  },
};
