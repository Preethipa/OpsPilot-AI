
import api from "./api";

export interface Customer {
  _id: string;
  customerName: string;
  companyName?: string;
  email?: string;
  phone?: string;
  customerType?: "individual" | "business";
  isActive: boolean;
}

interface CustomerResponse {
  success: boolean;
  count: number;
  customers: Customer[];
}

const CUSTOMER_URL = "/customers";

const customerService = {
  getCustomers: async (): Promise<Customer[]> => {
    const response = await api.get<CustomerResponse>(CUSTOMER_URL);

    return response.data.customers;
  },
};

export default customerService;
