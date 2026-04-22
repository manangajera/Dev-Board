import api from './axios';
import { fetchSessionById } from './sessionsApi';
import { toast } from 'react-hot-toast';

export const createTaskAPI = (data) => api.post('/tasks', data);
export const toggleTaskAPI = (id) => api.patch(`/tasks/${id}/toggle`);
export const updateTaskAPI = (id, data) => api.put(`/tasks/${id}`, data);
export const deleteTaskAPI = (id) => api.delete(`/tasks/${id}`);

export const addTask = async (sessionId, title, type = 'feature') => {
  try {
    await createTaskAPI({ session_id: sessionId, title, type });
    toast.success('Task added');
    await fetchSessionById(sessionId); // reload session and tasks
  } catch (err) {
    toast.error('Failed to add task');
    throw err;
  }
};

export const toggleTask = async (sessionId, taskId) => {
  try {
    await toggleTaskAPI(taskId);
    await fetchSessionById(sessionId); // reload session and tasks
  } catch (err) {
    toast.error('Failed to toggle task');
    throw err;
  }
};

export const editTask = async (sessionId, taskId, title) => {
  try {
    await updateTaskAPI(taskId, { title });
    toast.success('Task updated');
    await fetchSessionById(sessionId);
  } catch (err) {
    toast.error('Failed to update task');
    throw err;
  }
};

export const removeTask = async (sessionId, taskId) => {
  try {
    await deleteTaskAPI(taskId);
    toast.success('Task deleted');
    await fetchSessionById(sessionId);
  } catch (err) {
    toast.error('Failed to delete task');
    throw err;
  }
};
