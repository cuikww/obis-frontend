import { api } from "@/lib/axios";
import { POBus, UpdatePORequest } from "../types";

export const poApi = {
  // AP-US-01: Mengambil profil PO berdasarkan ID
  getProfile: async (id: string): Promise<POBus> => {
    const { data } = await api.get<POBus>(`/po-bus/${id}`);
    return data;
  },

  // AP-US-01: Update profil PO
  updateProfile: async (id: string, payload: UpdatePORequest): Promise<POBus> => {
    const { data } = await api.patch<POBus>(`/po-bus/${id}`, payload);
    return data;
  },
};