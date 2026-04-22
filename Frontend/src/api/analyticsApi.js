import api from './axios';

export const getOverviewAPI = () => api.get('/analytics/overview');
export const getDailyAPI = (days = 30) => api.get(`/analytics/daily?days=${days}`);
export const getWeeklyAPI = () => api.get('/analytics/weekly');
export const getHeatmapAPI = () => api.get('/analytics/heatmap');
export const getTechStackAPI = () => api.get('/analytics/techstack');
