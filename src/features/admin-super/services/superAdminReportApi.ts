import { api } from "@/lib/axios";

export const superAdminReportApi = {
  // Mengambil ringkasan dashboard sistem
  getSystemDashboard: async () => {
    const { data } = await api.get("/reports/dashboard");
    return data;
  },
};