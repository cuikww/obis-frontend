import { api } from "@/lib/axios";
import { AdminComplaint, UpdateComplaintStatusDto } from "../types";

export const complaintApi = {
  // Mengambil semua keluhan masuk
  getAll: async (): Promise<AdminComplaint[]> => {
    const { data } = await api.get("/complaints/admin/all");
    return data;
  },
  
  // Menanggapi atau mengubah status keluhan
  resolve: async (id: string, payload: UpdateComplaintStatusDto): Promise<AdminComplaint> => {
    const { data } = await api.patch(`/complaints/admin/${id}/resolve`, payload);
    return data;
  }
};