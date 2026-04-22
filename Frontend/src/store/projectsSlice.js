import { createSlice } from "@reduxjs/toolkit";

const projectsSlice = createSlice({
  name: "projects",
  initialState: {
    projects: [],
    stats: [],
    selectedProject: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    setProjects: (state, action) => {
      state.projects = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setStats: (state, action) => {
      state.stats = action.payload;
    },
    setSelectedProject: (state, action) => {
      state.selectedProject = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  setLoading,
  setError,
  clearError,
  setProjects,
  setStats,
  setSelectedProject,
} = projectsSlice.actions;
export default projectsSlice.reducer;
