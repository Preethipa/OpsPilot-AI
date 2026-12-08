
import { createAsyncThunk } from "@reduxjs/toolkit";

import { getCurrentUser } from "../../services/authService";
import { authStorage } from "../../utils/authStorage";

import type { User } from "../../types/auth.types";

export const checkAuthThunk = createAsyncThunk<User | null>(
  "auth/checkAuth",
  async () => {
    const token = authStorage.getToken();

    if (!token) {
      authStorage.clear();
      return null;
    }

    try {
      const response = await getCurrentUser();

      if (!response.success || !response.user) {
        authStorage.clear();
        return null;
      }

      authStorage.save(token, response.user);

      return response.user;
    } catch {
      authStorage.clear();
      return null;
    }
  }
);
