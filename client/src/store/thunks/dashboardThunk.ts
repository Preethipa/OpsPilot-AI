
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAdminDashboard } from "../../services/dashboardService";
import type { AdminDashboardResponse } from "../../types/dashboard.types";
import type { DashboardPeriod } from "../../services/dashboardService";

export const fetchAdminDashboard = createAsyncThunk<
  AdminDashboardResponse,
  DashboardPeriod,
  { rejectValue: string }
>(
  "dashboard/fetchAdminDashboard",
  async (period, { rejectWithValue }) => {
    try {
      return await getAdminDashboard(period);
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
