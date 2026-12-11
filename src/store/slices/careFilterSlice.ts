import type { ReservationStatus } from '@/types/reservation.type';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CareFilterState {
  status: ReservationStatus;
  month: string | undefined;
}

const initialState: CareFilterState = {
  status: 'pending',
  month: undefined,
};

const careFilterSlice = createSlice({
  name: 'careFilter',
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ReservationStatus>) => {
      state.status = action.payload;
    },
    setMonth: (state, action: PayloadAction<string>) => {
      state.month = action.payload;
    },
  },
});

export const { setStatus, setMonth } = careFilterSlice.actions;
export default careFilterSlice.reducer;
