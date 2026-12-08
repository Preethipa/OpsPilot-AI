
import type { User } from "../types/auth.types";

const TOKEN_KEY = "opspilot_token";
const USER_KEY = "opspilot_user";

export const authStorage = {
  getToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser: (): User | null => {
    const user = localStorage.getItem(USER_KEY);

    if (!user) return null;

    try {
      return JSON.parse(user) as User;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  },

  save: (token: string, user: User): void => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clear: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    console.log('TOKEN_KEY', TOKEN_KEY, 'USER_KEY',USER_KEY);
    
  },
};
