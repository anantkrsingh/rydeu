import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../types/login';

interface UserState {
  isSignedIn: boolean | null;
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

const initialState: UserState = {
  isSignedIn: null,
  user: null,
  token: null,
  isLoading: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.isSignedIn = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isLoading = false;
    },
    logout: (state) => {
      state.isSignedIn = false;
      state.user = null;
      state.token = null;
      state.isLoading = false;
    },
    setInitialAuthState: (state, action: PayloadAction<{ isSignedIn: boolean; user: User | null; token: string | null }>) => {
      state.isSignedIn = action.payload.isSignedIn;
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
  },
});

export const { loginSuccess, logout, setLoading, setInitialAuthState } = userSlice.actions;
export default userSlice.reducer;

