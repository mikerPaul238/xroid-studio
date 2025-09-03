import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface FocusState {
    value: any;
}

const initialState: FocusState = {
    value: '',
};

export const focus = createSlice({
    name: 'focus',
    initialState,
    reducers: {
        clearFocus: () => initialState,
        setFocus: (state, action: PayloadAction<any>) => ({
            ...state,
            value: action.payload,
        }),
    },
});

export const { clearFocus, setFocus } = focus.actions;
export default focus.reducer;
