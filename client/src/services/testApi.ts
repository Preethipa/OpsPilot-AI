
import axios from "axios";
import api from "./api";

export const testApiConnection = async (): Promise<void> => {
  try {
    const response = await api.get("/auth/me");

    console.log("API connection successful:", response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("API responded:", error.response?.status);
    } else {
      console.error("API connection failed:", error);
    }
  }
};
