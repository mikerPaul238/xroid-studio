import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { User } from 'firebase/auth';

interface AuthState {
    user: User | null;
}

const initialState: AuthState = {
    user: null,
};

export const auth = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        clearAuth: () => initialState,
        setAuth: (state, action: PayloadAction<User>) => ({
            ...state,
            user: action.payload,
        }),
    },
});

export const { clearAuth, setAuth } = auth.actions;
export default auth.reducer;
