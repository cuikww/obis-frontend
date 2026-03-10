import { api } from "@/lib/axios";

export const promoApi = {
  create: async (payload: { code: string; discountPercentage: number; validFrom: string; validUntil: string; usageLimit: number }) => {
    const { data } = await api.post('/promos', payload);
    return data;
  },
  getAll: async () => {
    const { data } = await api.get('/promos');
    return data;
  }
};