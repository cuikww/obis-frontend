import { api } from "@/lib/axios";
import { Terminal, CreateTerminalDto } from "../types";
import axios from "axios";

export const terminalApi = {
  getAll: async (): Promise<Terminal[]> => {
    const { data } = await api.get<Terminal[]>("/terminals");
    return data;
  },
  create: async (payload: CreateTerminalDto): Promise<Terminal> => {
    const { data } = await api.post<Terminal>("/terminals", payload);
    return data;
  },
  update: async (id: string, payload: Partial<CreateTerminalDto>): Promise<Terminal> => {
    const { data } = await api.patch<Terminal>(`/terminals/${id}`, payload);
    return data;
  },
  delete: async (id: string): Promise<void> => {
    // Kita tambahkan penanganan error di level API
    return await api.delete(`/terminals/${id}`);
  },

  // SUMBER BARU: Aman dari CORS
  getProvinces: async () => {
    const { data } = await axios.get("https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json");
    // API Emsifa mengembalikan format: [{ id: "52", name: "NUSA TENGGARA BARAT" }]
    return data; 
  },
  getRegencies: async (provinceId: string) => {
    // provinceId HARUS berupa angka string (misal "52")
    const { data } = await axios.get(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${provinceId}.json`);
    return data;
  }
};