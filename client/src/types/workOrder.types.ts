
export type WorkOrderServiceType =
  | "installation"
  | "maintenance"
  | "repair"
  | "inspection";

export type WorkOrderPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent";

export type WorkOrderStatus =
  | "open"
  | "assigned"
  | "in_progress"
  | "on_hold"
  | "completed"
  | "cancelled";

export interface WorkOrderCustomer {
  _id: string;
  customerName: string;
  companyName?: string;
  email?: string;
  phone?: string;
}

export interface WorkOrderAsset {
  _id: string;
  assetName: string;
  assetCode: string;
  category?: string;
  location?: string;
  status?: string;
}

export interface WorkOrderTechnician {
  _id: string;
  name: string;
  email?: string;
  role?: "admin" | "manager" | "technician";
}

export interface WorkOrder {
  _id: string;
  workOrderNumber: string;
  title: string;
  description?: string;

  customer: WorkOrderCustomer | string;
  asset: WorkOrderAsset | string;
  assignedTechnician?: WorkOrderTechnician | string | null;

  serviceType: WorkOrderServiceType;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;

  scheduledDate?: string;
  dueDate?: string;
  completedAt?: string;

  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkOrderStats {
  total: number;
  open: number;
  assigned: number;
  inProgress: number;
  onHold: number;
  completed: number;
  cancelled: number;
}

export interface WorkOrderResponse {
 success: boolean;
  count: number;
  workOrders: WorkOrder[];
}

export interface SingleWorkOrderResponse {
  success: boolean;
  message: string;
  workOrder: WorkOrder;
}

export interface WorkOrderQueryParams {
  search?: string;
  status?: WorkOrderStatus | "all";
  priority?: WorkOrderPriority | "all";
  page?: number;
  limit?: number;
}

export interface WorkOrderDeleteResponse {
  success: boolean;
  message: string;
}


export type WorkOrderActivityType =
  | "created"
  | "updated"
  | "technician_assigned"
  | "status_changed";

export interface WorkOrderActivityChange {
  field: string;
  oldValue?: string;
  newValue?: string;
}

export interface WorkOrderActivity {
  _id: string;
  workOrder: string;
  action: WorkOrderActivityType;
  description: string;
  performedBy: string;
  performedByName: string;
  performedByRole: "admin" | "manager" | "technician";
  changes: WorkOrderActivityChange[];
  createdAt: string;
}

export interface WorkOrderActivitiesResponse {
  success: boolean;
  message: string;
  count: number;
  activities: WorkOrderActivity[];
}

export interface WorkOrderStatusSummary {
  open: number;
  assigned: number;
  inProgress: number;
  onHold?: number;
  completed: number;
  cancelled?: number;
}