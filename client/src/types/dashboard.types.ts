
export interface DashboardStats {
  totalAssets: number;
  totalCustomers: number;
  totalWorkOrders: number;
  activeTechnicians: number;
}

export interface WorkOrderStatus {
  open: number;
  assigned: number;
  inProgress: number;
  completed: number;
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    name: string;
    role: "admin";
  };
  stats: DashboardStats;
  workOrderStatus: WorkOrderStatus;
  monthlyWorkOrders: MonthlyWorkOrder[];
  recentWorkOrders: RecentWorkOrder[];
}

export interface DashboardState {
  data: AdminDashboardResponse | null;
  loading: boolean;
  error: string | null;
}

export interface MonthlyWorkOrder {
  year: number;
  month: number;
  count: number;
}


export interface RecentWorkOrder {
  id: string;
  workOrderNumber: string;
  title: string;
  customerName: string;
  assetName: string;
  assetCode: string;
  assignedTechnicianName: string;
  priority: "low" | "medium" | "high" | "urgent";
  status:
    | "open"
    | "assigned"
    | "in_progress"
    | "on_hold"
    | "completed"
    | "cancelled";
  createdAt: string;
}
