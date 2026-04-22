import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    sidebarOpen: typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
    viewMode: "table",
    filters: {
      project_id: "",
      startDate: "",
      endDate: "",
      page: 1,
      limit: 10,
    },
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        project_id: "",
        startDate: "",
        endDate: "",
        page: 1,
        limit: 10,
      };
    },
  },
});

export const { toggleSidebar, setSidebarOpen, setViewMode, setFilters, resetFilters } = uiSlice.actions;
export default uiSlice.reducer;
