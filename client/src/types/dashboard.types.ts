import type { WorkOrderStatusSummary } from "./workOrder.types";

export interface DashboardStats {
    totalAssets: number;
    totalCustomers: number;
    totalWorkOrders: number;
    activeTechnicians: number;
    overdueWorkOrders: number;
}

export interface WorkOrderStatus {
    open: number;
    assigned: number;
    inProgress: number;
    onHold?: number;
    completed: number;
    cancelled?: number;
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
    workOrderStatus: WorkOrderStatusSummary;
    monthlyWorkOrders: MonthlyWorkOrder[];
    recentWorkOrders: RecentWorkOrder[];
    technicianWorkload: TechnicianWorkload[];
    workOrderPriority: WorkOrderPrioritySummary;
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

export interface TechnicianWorkload {
    technicianId: string;
    technicianName: string;
    activeWorkOrders: number;
}

export interface WorkOrderPrioritySummary {
    low: number;
    medium: number;
    high: number;
    urgent: number;
}