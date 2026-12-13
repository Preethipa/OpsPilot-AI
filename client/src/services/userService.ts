import api from "./api";

export type UserRole = "admin" | "manager" | "technician";

export interface TechnicianWorkload {
  totalAssigned: number;
  activeWorkOrders: number;
  completedWorkOrders: number;
}

export type TechnicianAvailability = "available" | "busy" | "inactive";

export interface Technician {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  phone?: string;
  employeeId?: string;
  specialization?: string;
  skills?: string[];
  experienceYears?: number;
  joiningDate?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  workload?: TechnicianWorkload;
  availability?: TechnicianAvailability;
  activeWorkOrders?: number;
}

export interface TechnicianWorkOrder {
  _id: string;
  workOrderNumber: string;
  title: string;
  status: string;
  priority: string;
  serviceType: string;
  scheduledDate?: string;
  dueDate?: string;
  customer?: {
    _id?: string;
    name?: string;
    customerName?: string;
  } | null;
  asset?: {
    _id?: string;
    name?: string;
    assetName?: string;
    serialNumber?: string;
  } | null;
}

export interface TechnicianDetails extends Technician {
  workload: TechnicianWorkload;
  availability: TechnicianAvailability;
  assignedWorkOrders: TechnicianWorkOrder[];
}

export interface TechnicianInput {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  employeeId?: string;
  specialization?: string;
  skills?: string[];
  experienceYears?: number;
  joiningDate?: string;
  notes?: string;
}

interface TechnicianListResponse {
  success: boolean;
  count: number;
  users: Technician[];
}

interface TechnicianResponse {
  success: boolean;
  message?: string;
  technician: Technician | TechnicianDetails;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "technician";
  isActive: boolean;
}

const USER_URL = "/users";

const userService = {
  getUsers: async (): Promise<Technician[]> => {
    const response = await api.get<{
      success: boolean;
      count: number;
      users: Technician[];
    }>(USER_URL);

    return response.data.users;
  },

  getTechnicians: async (params?: {
    search?: string;
    status?: string;
    sort?: string;
  }): Promise<Technician[]> => {
    const response = await api.get<TechnicianListResponse>(
      `${USER_URL}/technicians`,
      { params }
    );

    return response.data.users;
  },

  getTechnicianById: async (
    id: string
  ): Promise<TechnicianDetails> => {
    const response = await api.get<{
      success: boolean;
      technician: TechnicianDetails;
    }>(`${USER_URL}/technicians/${id}`);

    return response.data.technician;
  },

  createTechnician: async (
    data: TechnicianInput
  ): Promise<Technician> => {
    const response = await api.post<TechnicianResponse>(
      `${USER_URL}/technicians`,
      data
    );

    return response.data.technician as Technician;
  },

  updateTechnician: async (
    id: string,
    data: Partial<TechnicianInput>
  ): Promise<Technician> => {
    const response = await api.put<TechnicianResponse>(
      `${USER_URL}/technicians/${id}`,
      data
    );

    return response.data.technician as Technician;
  },

  updateTechnicianStatus: async (
    id: string,
    isActive: boolean
  ): Promise<void> => {
    await api.patch(`${USER_URL}/technicians/${id}/status`, {
      isActive,
    });
  },

  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`${USER_URL}/${id}`);
  },
};

export default userService;