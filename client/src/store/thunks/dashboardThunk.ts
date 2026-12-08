
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAdminDashboard } from "../../services/dashboardService";
import type { AdminDashboardResponse } from "../../types/dashboard.types";

export const fetchAdminDashboard = createAsyncThunk<
  AdminDashboardResponse,
  void,
  { rejectValue: string }
>(
  "dashboard/fetchAdminDashboard",
  async (_, { rejectWithValue }) => {
    try {
      return await getAdminDashboard();
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        return rejectWithValue(
          error.response?.data?.message || "Failed to load dashboard"
        );
      }

      return rejectWithValue("Something went wrong");
    }
  }
);
