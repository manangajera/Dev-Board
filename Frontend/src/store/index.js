import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import uiReducer from './uiSlice';
import projectsReducer from './projectsSlice';
import sessionsReducer from './sessionsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    projects: projectsReducer,
    sessions: sessionsReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});
