import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface SearchState {
  location?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
}

const initialState: SearchState = {
  location: undefined,
  startDate: undefined,
  endDate: undefined,
  startTime: undefined,
  endTime: undefined,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearch: (state, action: PayloadAction<Partial<SearchState>>) => {
      Object.assign(state, action.payload);
    },
    setLocation: (state, action: PayloadAction<string>) => {
      state.location = action.payload;
    },
    setDates: (state, action: PayloadAction<{ startDate?: string; endDate?: string }>) => {
      state.startDate = action.payload.startDate;
      state.endDate = action.payload.endDate;
    },
    setTimes: (state, action: PayloadAction<{ startTime?: string; endTime?: string }>) => {
      state.startTime = action.payload.startTime;
      state.endTime = action.payload.endTime;
    },
    clearSearch: () => initialState,
  },
});

export const { setSearch, setLocation, setDates, setTimes, clearSearch } = searchSlice.actions;
export default searchSlice.reducer;
