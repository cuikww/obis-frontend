import { api } from "@/lib/axios";

export const facilityApi = {
  // Ambil fasilitas (Umum + Milik PO)
  getAll: async () => {
    const { data } = await api.get("/facilities");
    return data;
  },
  
  create: async (name: string) => {
    const { data } = await api.post("/facilities", { name });
    return data;
  },

  update: async (id: string, name: string) => {
    const { data } = await api.patch(`/facilities/${id}`, { name });
    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/facilities/${id}`);
  }
};