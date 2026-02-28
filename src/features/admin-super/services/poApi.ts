import { api } from "@/lib/axios";
import { PoBus, CreatePoBusDto } from "../types";

export const poApi = {
  // Ambil semua PO (untuk tabel)
  getAllPOs: async () => {
    const { data } = await api.get<PoBus[]>("/po-bus");
    return data;
  },

  // Simpan PO baru dari Form
  createPO: async (payload: CreatePoBusDto) => {
    const { data } = await api.post<PoBus>("/po-bus", payload);
    return data;
  },

    getOnePO: async (id: string) => {
    const { data } = await api.get(`/po-bus/${id}`);
    return data;
  },

  // Update data PO (sudah ada di kode sebelumnya, pastikan endpointnya PATCH /po-bus/:id)
  updatePO: async (id: string, payload: any) => {
    const { data } = await api.patch(`/po-bus/${id}`, payload);
    return data;
  },
  // Hapus PO
  deletePO: async (id: string) => {
    const { data } = await api.delete(`/po-bus/${id}`);
    return data;
  }
};