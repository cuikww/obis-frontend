import { api } from "@/lib/axios";
import { AuthResponse, User } from "../types";

export const authApi = {
  login: async (credentials: any): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>("/auth/login", credentials);
    return data;
  },

  // Registrasi Pelanggan Biasa
  register: async (userData: any): Promise<any> => {
    const { data } = await api.post("/users/customer/register", userData);
    return data;
  },

  // Registrasi Admin PO
  registerAdminPo: async (userData: any): Promise<any> => {
    const { data } = await api.post("/users/admin-po/register", userData);
    return data;
  },

  // Verifikasi OTP
  verifyOtp: async (email: string, otp: string): Promise<any> => {
    const { data } = await api.post("/auth/verify-otp", { email, otp });
    return data;
  },

  getMe: async (): Promise<any> => {
    const { data } = await api.get("/users/profile");
    return data;
  },
  forgotPassword: async (email: string) => {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const { data } = await api.post("/auth/reset-password", { token, newPassword });
    return data;
  }
};