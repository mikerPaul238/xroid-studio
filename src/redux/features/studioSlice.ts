import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { Studio } from '@src/types/types';

interface StudioState {
    studio: Studio | null;
}

const initialState: StudioState = {
    studio: null,
};

export const studio = createSlice({
    name: 'studio',
    initialState,
    reducers: {
        clearStudio: () => initialState,
        setStudio: (state, action: PayloadAction<Studio>) => ({
            ...state,
            studio: action.payload,
        }),
        setCube: (state, action: PayloadAction<number>) => ({
            ...state,
            studio: {
                ...state.studio,
                energyCube: action.payload,
            },
        }),
    },
});

export const { clearStudio, setStudio, setCube } = studio.actions;
export default studio.reducer;
