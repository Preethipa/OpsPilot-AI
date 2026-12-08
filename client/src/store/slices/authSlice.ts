
import { createSlice } from "@reduxjs/toolkit";

import type { AuthState } from "../../types/auth.types";
import { authStorage } from "../../utils/authStorage";
import { loginThunk } from "../thunks/authThunk";
import { checkAuthThunk } from "../thunks/checkAuthThunk";

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.initialized = true;
      })

      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Unable to login";
        state.initialized = true;
      })

      // Startup authentication verification
      .addCase(checkAuthThunk.pending, (state) => {
        state.initialized = false;
      })

      .addCase(checkAuthThunk.fulfilled, (state, action) => {
        state.initialized = true;
        state.user = action.payload;
        state.token = action.payload ? authStorage.getToken() : null;
        state.isAuthenticated = Boolean(action.payload);
      })

      .addCase(checkAuthThunk.rejected, (state) => {
        state.initialized = true;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
