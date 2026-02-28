import { api } from "@/lib/axios";
import { AuthResponse, User } from "../types";

export const authApi = {
  login: async (credentials: any): Promise<AuthResponse> => {
    // Pastikan ini sesuai dengan controller Auth kamu (biasanya /auth/login)
    const { data } = await api.post<AuthResponse>("/auth/login", credentials);
    return data;
  },

  // Perbaikan Jalur: Ditambahkan /users di depan
  register: async (userData: any): Promise<any> => {
    const { data } = await api.post("/users/customer/register", userData);
    return data;
  },

  getMe: async (): Promise<any> => {
    const { data } = await api.get("/users/profile");
    return data;
  },
};