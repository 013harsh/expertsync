import { createSlice } from '@reduxjs/toolkit';

const expertSlice = createSlice({
  name: 'expert',
  initialState: {
    experts: [],
    selectedExpert: null,
    dashboard: null,
    loading: false,
    error: null,
    filters: { category: 'All', search: '' },
  },
  reducers: {
    setExperts(state, action) {
      state.experts = action.payload;
    },
    setSelectedExpert(state, action) {
      state.selectedExpert = action.payload;
    },
    setDashboard(state, action) {
      state.dashboard = action.payload;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
});

export const { setExperts, setSelectedExpert, setDashboard, setLoading, setError, setFilters } = expertSlice.actions;
export default expertSlice.reducer;
