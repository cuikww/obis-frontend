import { api } from "@/lib/axios";

export const superAdminTripApi = {
  // Pastikan 'limit' ada di dalam definisi type params di bawah ini
  getTrips: async (params: {
    poBusId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number; 
    search?: string;
    status?: string;
  }): Promise<any> => {
    // Bersihkan parameter dari nilai yang tidak perlu
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== 'ALL' && v !== undefined && v !== "")
    );
    const { data } = await api.get("/trips/admin", { params: cleanParams });
    return data;
  },

  createTrip: async (payload: any) => {
    const { data } = await api.post("/trips", payload);
    return data;
  },

  updateTrip: async (id: string, payload: any) => {
    const { data } = await api.patch(`/trips/${id}`, payload);
    return data;
  },

  deleteTrip: async (id: string) => {
    await api.delete(`/trips/${id}`);
  },

  updateStatus: async (id: string, status: string) => {
    const { data } = await api.patch(`/trips/${id}/status`, { status });
    return data;
  },

  getManifest: async (id: string) => {
    const { data } = await api.get(`/trips/${id}/manifest`);
    return data;
  }
};