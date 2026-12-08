
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

import { loginUser } from "../../services/authService";
import { authStorage } from "../../utils/authStorage";

import type {
  LoginCredentials,
  LoginResponse,
} from "../../types/auth.types";

export const loginThunk = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: string }
>(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await loginUser(credentials);

      authStorage.save(response.token, response.user);

      return response;
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        return rejectWithValue(
          error.response?.data?.message || "Login failed"
        );
      }

      return rejectWithValue("Something went wrong");
    }
  }
);
