import { createSlice } from '@reduxjs/toolkit';

const userInfoFromStorage = localStorage.getItem('userInfo')
  ? JSON.parse(localStorage.getItem('userInfo'))
  : null;

const initialState = {
  userInfo: userInfoFromStorage,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authRequest(state) {
      state.loading = true;
      state.error = null;
    },
    authSuccess(state, action) {
      state.loading = false;
      state.userInfo = action.payload;
      localStorage.setItem('userInfo', JSON.stringify(action.payload));
    },
    authFail(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    authLogout(state) {
      state.userInfo = null;
      state.loading = false;
      state.error = null;
      localStorage.removeItem('userInfo');
      localStorage.removeItem('cartItems'); // clear cart on logout
    },
    authUpdateProfile(state, action) {
      state.loading = false;
      state.userInfo = action.payload;
      localStorage.setItem('userInfo', JSON.stringify(action.payload));
    }
  }
});

export const {
  authRequest,
  authSuccess,
  authFail,
  authLogout,
  authUpdateProfile
} = authSlice.actions;

export default authSlice.reducer;
