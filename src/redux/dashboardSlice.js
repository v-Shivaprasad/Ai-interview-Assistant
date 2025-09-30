import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  candidates: [],
  searchTerm: '',
  sortBy: 'name',
  sortOrder: 'asc'
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    addCandidate: (state, action) => {
      state.candidates.push({
        id: Date.now(),
        ...action.payload,
        createdAt: new Date().toISOString()
      });
    },
    updateCandidate: (state, action) => {
      const index = state.candidates.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.candidates[index] = { ...state.candidates[index], ...action.payload };
      }
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    setSorting: (state, action) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    }
  }
});

export const { addCandidate, updateCandidate, setSearchTerm, setSorting } = dashboardSlice.actions;
export default dashboardSlice.reducer;