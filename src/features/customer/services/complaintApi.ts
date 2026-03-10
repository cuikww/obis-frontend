import { api } from "@/lib/axios";
import { Complaint, CreateComplaintDto } from "../types";

export const complaintApi = {
  // Mengirim laporan baru
  create: async (payload: CreateComplaintDto): Promise<Complaint> => {
    const { data } = await api.post("/complaints", payload);
    return data;
  },
  
  // Melihat riwayat laporan sendiri
  getMyComplaints: async (): Promise<Complaint[]> => {
    const { data } = await api.get("/complaints/my");
    return data;
  },
};