
import api from "./api";

import type {
    WorkOrder,
    WorkOrderResponse,
    SingleWorkOrderResponse,
    WorkOrderQueryParams,
} from "../types/workOrder.types";

const WORK_ORDER_URL = "/work-orders";

const workOrderService = {
    // Get all work orders
    getWorkOrders: async (
        params?: WorkOrderQueryParams
    ): Promise<WorkOrder[]> => {
        const response = await api.get<WorkOrderResponse>(
            WORK_ORDER_URL,
            { params }
        );

        return response.data.workOrders;
    },

    getWorkOrderActivities: async (id: string) => {
        const response = await api.get(
            `${WORK_ORDER_URL}/${id}/activities`
        );

        return response.data;
    },

    // Get work order by ID
    getWorkOrderById: async (id: string): Promise<WorkOrder> => {
        const response = await api.get<SingleWorkOrderResponse>(
            `${WORK_ORDER_URL}/${id}`
        );

        return response.data.workOrder;
    },

    // Create work order
    createWorkOrder: async (
        payload: Partial<WorkOrder>
    ): Promise<WorkOrder> => {
        const response = await api.post<SingleWorkOrderResponse>(
            WORK_ORDER_URL,
            payload
        );

        return response.data.workOrder;
    },

    // Update work order
    updateWorkOrder: async (
        id: string,
        payload: Partial<WorkOrder>
    ): Promise<WorkOrder> => {
        const response = await api.put<SingleWorkOrderResponse>(
            `${WORK_ORDER_URL}/${id}`,
            payload
        );

        return response.data.workOrder;
    },

    // Assign technician
    assignTechnician: async (
        id: string,
        assignedTechnician: string
    ): Promise<WorkOrder> => {
        const response = await api.patch<SingleWorkOrderResponse>(
            `${WORK_ORDER_URL}/${id}/assign`,
            { assignedTechnician }
        );

        return response.data.workOrder;
    },

    // Update work order status
    updateWorkOrderStatus: async (
        id: string,
        status: WorkOrder["status"]
    ): Promise<WorkOrder> => {
        const response = await api.patch<SingleWorkOrderResponse>(
            `${WORK_ORDER_URL}/${id}/status`,
            { status }
        );

        return response.data.workOrder;
    },

    // Delete work order
    deleteWorkOrder: async (id: string): Promise<void> => {
        await api.delete(`${WORK_ORDER_URL}/${id}`);
    },
};

export default workOrderService;
