import { api } from "@/lib/axios";

export const reportApi = {
  // Mengambil laporan transaksi dengan filter
  getPoReport: async (params?: { startDate?: string; endDate?: string; status?: string }) => {
    const response = await api.get('/reports/dashboard-po', { params });
    return response.data;
  },

  // Mengambil manifest untuk trip tertentu
  getManifest: async (tripId: string) => {
    const response = await api.get(`/reports/manifest/${tripId}`);
    return response.data;
  }
};