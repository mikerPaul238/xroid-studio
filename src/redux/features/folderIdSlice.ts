import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface FolderIdState {
    value: string | null;
}

const initialState: FolderIdState = {
    value: null,
};
export const folderId = createSlice({
    name: 'folderId',
    initialState,
    reducers: {
        clearFolderId: () => initialState,
        setFolderId: (state, action: PayloadAction<string>) => ({
            ...state,
            value: action.payload,
        }),
    },
});

export const { clearFolderId, setFolderId } = folderId.actions;
export default folderId.reducer;
