import type { WorkOrderStatus } from "../types/workOrder.types";
import type { UserRole } from "../types/auth.types";

export const canEditWorkOrder = (
  role: UserRole,
  status: WorkOrderStatus
): boolean => {
  return (
    (role === "admin" || role === "manager") &&
    status !== "completed" &&
    status !== "cancelled"
  );
};

export const canDeleteWorkOrder = (
  role: UserRole,
  status: WorkOrderStatus
): boolean => {
  return role === "admin" && status !== "in_progress";
};

export const getEditDisabledReason = (
  role: UserRole,
  status: WorkOrderStatus
): string => {
  if (role === "technician") {
    return "Technicians cannot edit work orders";
  }

  if (status === "completed" || status === "cancelled") {
    return "Completed or cancelled work orders cannot be edited";
  }

  return "";
};

export const getDeleteDisabledReason = (
  role: UserRole,
  status: WorkOrderStatus
): string => {
  if (role !== "admin") {
    return "Only administrators can delete work orders";
  }

  if (status === "in_progress") {
    return "Work orders in progress cannot be deleted";
  }

  return "";
};