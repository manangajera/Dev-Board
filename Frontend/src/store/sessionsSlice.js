import { createSlice } from '@reduxjs/toolkit';

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState: {
    sessions: [],
    selectedSession: null,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
    },
    isLoading: false,
    error: null,
  },
  reducers: {
    setLoading: (state, action) => { state.isLoading = action.payload; },
    setError: (state, action) => { state.error = action.payload; state.isLoading = false; },
    clearError: (state) => { state.error = null; },
    setSessions: (state, action) => {
      state.sessions = action.payload.data || [];
      state.pagination = action.payload.pagination || { currentPage: 1, totalPages: 1, totalItems: 0 };
      state.isLoading = false;
      state.error = null;
    },
    setSelectedSession: (state, action) => {
      state.selectedSession = action.payload;
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const { setLoading, setError, clearError, setSessions, setSelectedSession } = sessionsSlice.actions;
export default sessionsSlice.reducer;
