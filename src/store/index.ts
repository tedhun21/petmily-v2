import { configureStore } from '@reduxjs/toolkit';

import authReducer from './slices/authSlice';
import careFilterReducer from './slices/careFilterSlice';
import searchReducer from './slices/searchSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    careFilter: careFilterReducer,
    search: searchReducer,
  },
});

export default store;
export type RootState = ReturnType<typeof store.getState>;
