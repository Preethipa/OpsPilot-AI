
import api from "./api";
import type { AdminDashboardResponse } from "../types/dashboard.types";

export type DashboardPeriod =
  | "all"
  | "today"
  | "last7days"
  | "last30days"
  | "thisyear";

export const getAdminDashboard = async (
  period: DashboardPeriod = "all"
): Promise<AdminDashboardResponse> => {
  const response = await api.get<AdminDashboardResponse>(
    "/admin/dashboard",
    {
      params: {
        period,
        timezoneOffset: new Date().getTimezoneOffset(),
      },
    }
  );

  return response.data;
};
