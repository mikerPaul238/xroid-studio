import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface LoadingState {
    loading: boolean | null;
}

const initialState: LoadingState = {
    loading: false,
};

export const loading = createSlice({
    name: 'loading',
    initialState,
    reducers: {
        clearLoadingGlobal: () => initialState,
        setLoadingGlobal: (state, action: PayloadAction<boolean>) => ({
            ...state,
            loading: action.payload,
        }),
    },
});

export const { clearLoadingGlobal, setLoadingGlobal } = loading.actions;
export default loading.reducer;
