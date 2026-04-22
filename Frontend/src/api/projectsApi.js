import api from './axios';
import { store } from '../store';
import { setProjects, setStats, setSelectedProject, setLoading, setError, clearError } from '../store/projectsSlice';
import { toast } from 'react-hot-toast';
export const getProjectsAPI = () => api.get('/projects');
export const getProjectStatsAPI = () => api.get('/projects/stats');
export const getProjectByIdAPI = (id) => api.get(`/projects/${id}`);
export const createProjectAPI = (data) => api.post('/projects', data);
export const updateProjectAPI = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProjectAPI = (id) => api.delete(`/projects/${id}`);
export const fetchProjects = async () => {
  store.dispatch(setLoading(true));
  store.dispatch(clearError());
  try {
    const res = await getProjectsAPI();
    store.dispatch(setProjects(res.data.data));
  } catch (err) {
    store.dispatch(setError(err.response?.data?.message || 'Failed to fetch projects'));
  }
};

export const fetchProjectStats = async () => {
  try {
    const res = await getProjectStatsAPI();
    store.dispatch(setStats(res.data.data));
  } catch (err) {
    console.error("Failed to load project stats", err);
  }
};

export const fetchProjectById = async (id) => {
  store.dispatch(setLoading(true));
  try {
    const res = await getProjectByIdAPI(id);
    store.dispatch(setSelectedProject(res.data.data));
  } catch (err) {
    store.dispatch(setError(err.response?.data?.message || 'Failed to load project details'));
  }
};

export const createProject = async (data) => {
  store.dispatch(setLoading(true));
  try {
    const res = await createProjectAPI(data);
    toast.success('Project created!');
    await fetchProjects();
    return res.data.data;
  } catch (err) {
    store.dispatch(setError(err.response?.data?.message || 'Failed to create project'));
    toast.error('Could not create project');
    throw err;
  }
};

export const updateProject = async (id, data) => {
  try {
    await updateProjectAPI(id, data);
    toast.success('Project updated!');
    await fetchProjects();
  } catch (err) {
    toast.error(err.response?.data?.message || 'Could not update project');
    throw err;
  }
};

export const removeProject = async (id) => {
  try {
    await deleteProjectAPI(id);
    toast.success('Project deleted successfully');
    await fetchProjects();
  } catch (err) {
    toast.error('Failed to delete project');
    throw err;
  }
};
