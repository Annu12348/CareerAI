import { configureStore, combineReducers } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AuthSlice from './slice/authSlice';
import ResumeSlice from './slice/resumeSlice'

const persistConfig = {
  key: 'CareerAI',
  version: 1,
  storage,
  whitelist: ['Auth'], // Only Auth state is persisted
};

const rootReducer = combineReducers({
  Auth: AuthSlice,
  Resume: ResumeSlice
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
export default store;