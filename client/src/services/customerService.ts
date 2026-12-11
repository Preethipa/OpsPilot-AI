
import api from "./api";

export interface CustomerAddress {
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface Customer {
  _id: string;
  customerName: string;
  companyName?: string;
  email?: string;
  phone?: string;
  customerType?: "individual" | "business";
  address?: CustomerAddress;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerPayload {
  customerName: string;
  companyName?: string;
  email?: string;
  phone?: string;
  customerType?: "individual" | "business";
  address?: CustomerAddress;
  notes?: string;
}

interface CustomerResponse {
  success: boolean;
  count?: number;
  message?: string;
  customers?: Customer[];
  customer?: Customer;
}

const CUSTOMER_URL = "/customers";

const customerService = {
  getCustomers: async (): Promise<Customer[]> => {
    const response = await api.get<CustomerResponse>(CUSTOMER_URL);
    return response.data.customers || [];
  },

  getCustomerById: async (id: string): Promise<Customer> => {
    const response = await api.get<CustomerResponse>(
      `${CUSTOMER_URL}/${id}`
    );
    return response.data.customer!;
  },

  createCustomer: async (
    payload: CustomerPayload
  ): Promise<Customer> => {
    const response = await api.post<CustomerResponse>(
      CUSTOMER_URL,
      payload
    );
    return response.data.customer!;
  },

  updateCustomer: async (
    id: string,
    payload: Partial<CustomerPayload>
  ): Promise<Customer> => {
    const response = await api.put<CustomerResponse>(
      `${CUSTOMER_URL}/${id}`,
      payload
    );
    return response.data.customer!;
  },

  updateCustomerStatus: async (
    id: string,
    isActive: boolean
  ): Promise<Customer> => {
    const response = await api.patch<CustomerResponse>(
      `${CUSTOMER_URL}/${id}/status`,
      { isActive }
    );
    return response.data.customer!;
  },

  deleteCustomer: async (id: string): Promise<void> => {
    await api.delete(`${CUSTOMER_URL}/${id}`);
  },
};

export default customerService;
