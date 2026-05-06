import { api } from "@/lib/axios";

export const superAdminReportApi = {
  getAllTransactions: async (params: any) => {
    const { data } = await api.get("/bookings/admin/all", { params });
    return data;
  }
};