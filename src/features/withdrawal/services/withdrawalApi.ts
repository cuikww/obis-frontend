import { api } from "@/lib/axios";

export const withdrawalApi = {
  // Get All (Untuk Admin PO me-return { balance, withdrawals }, untuk Super Admin me-return array withdrawals)
  getAll: async () => {
    const { data } = await api.get("/withdrawals");
    return data;
  },
  // Admin PO
  create: async (payload: { amount: number; bankName: string; accountNumber: string; accountHolderName: string }) => {
    const { data } = await api.post("/withdrawals", payload);
    return data;
  },
  confirm: async (id: string) => {
    const { data } = await api.patch(`/withdrawals/${id}/confirm`);
    return data;
  },
  // Super Admin
  process: async (id: string, proofUrl: string) => {
    const { data } = await api.patch(`/withdrawals/${id}/process`, { proofUrl });
    return data;
  },
  reject: async (id: string, rejectionReason: string) => {
    const { data } = await api.patch(`/withdrawals/${id}/reject`, { rejectionReason });
    return data;
  }
};