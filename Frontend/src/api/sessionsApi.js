import api from './axios';
import { store } from '../store';
import { setSessions, setSelectedSession, setLoading, setError, clearError } from '../store/sessionsSlice';
import { toast } from 'react-hot-toast';
export const getSessionsAPI = (params) => api.get('/sessions', { params });
export const getSessionByIdAPI = (id) => api.get(`/sessions/${id}`);
export const createSessionAPI = (data) => api.post('/sessions', data);
export const updateSessionAPI = (id, data) => api.put(`/sessions/${id}`, data);
export const deleteSessionAPI = (id) => api.delete(`/sessions/${id}`);
export const searchSessionsAPI = (q) => api.get(`/sessions/search?q=${q}`);
export const fetchAllSessions = async (filters = {}) => {
  store.dispatch(setLoading(true));
  store.dispatch(clearError());
  try {
    const res = await getSessionsAPI(filters);
    store.dispatch(setSessions({ data: res.data.data, pagination: res.data.pagination }));
  } catch (err) {
    store.dispatch(setError(err.response?.data?.message || 'Failed to fetch sessions'));
  }
};

export const fetchSessionById = async (id) => {
  store.dispatch(setLoading(true));
  store.dispatch(clearError());
  try {
    const res = await getSessionByIdAPI(id);
    store.dispatch(setSelectedSession(res.data.data));
  } catch (err) {
    store.dispatch(setError(err.response?.data?.message || 'Failed to fetch session metadata'));
  }
};

export const createSession = async (data) => {
  store.dispatch(setLoading(true));
  try {
    const res = await createSessionAPI(data);
    toast.success('Session logged!');
    return res.data.data;
  } catch (err) {
    store.dispatch(setError(err.response?.data?.message || 'Failed to log session'));
    toast.error('Could not log session');
    throw err;
  }
};

export const updateSession = async (id, data) => {
  try {
    await updateSessionAPI(id, data);
    toast.success('Session updated!');
    await fetchSessionById(id); // reload active session automatically
  } catch (err) {
    toast.error(err.response?.data?.message || 'Could not update session');
    throw err;
  }
};

export const removeSession = async (id) => {
  try {
    await deleteSessionAPI(id);
    toast.success('Session deleted forever.');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Could not delete session');
    throw err;
  }
};
