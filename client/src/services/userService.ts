
import api from "./api";

export type UserRole = "admin" | "manager" | "technician";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

interface UserResponse {
  success: boolean;
  count: number;
  users: User[];
}

const USER_URL = "/users";

const userService = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get<UserResponse>(USER_URL);

    return response.data.users;
  },

  getTechnicians: async (): Promise<User[]> => {
    const response = await api.get<UserResponse>(
      `${USER_URL}/technicians`
    );

    return response.data.users;
  },

  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`${USER_URL}/${id}`);
  },
};

export default userService;
