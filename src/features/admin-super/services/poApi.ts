import { api } from "@/lib/axios";
import { PoBus, UpdatePoBusDto, CreatePoBusDto } from "../types"; // Pastikan CreatePoBusDto diimpor

export const poApi = {
  getAllPOs: async () => {
    const { data } = await api.get<PoBus[]>("/po-bus");
    return data;
  },

  getOnePO: async (id: string) => {
    const { data } = await api.get<PoBus>(`/po-bus/${id}`);
    return data;
  },

  // FIX: Tambahkan method createPO yang hilang
  createPO: async (payload: CreatePoBusDto) => {
    const { data } = await api.post<PoBus>("/po-bus", payload);
    return data;
  },

  updatePO: async (id: string, payload: UpdatePoBusDto) => {
    const { data } = await api.patch<PoBus>(`/po-bus/${id}`, payload);
    return data;
  },

  deletePO: async (id: string) => {
    await api.delete(`/po-bus/${id}`);
  }
};