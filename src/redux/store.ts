import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useSelector } from 'react-redux';
import authReducer from './features/authSlice';
import studioReducer from './features/studioSlice';
import loadingReducer from './features/loadingSlice';
import focusReducer from './features/focusInputSlice';
import folderIdReducer from './features/folderIdSlice';

export const store = configureStore({
    reducer: { authReducer, studioReducer, loadingReducer, focusReducer, folderIdReducer },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
