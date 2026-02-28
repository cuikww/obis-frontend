import { api } from "@/lib/axios";

export const tripApi = {
  // Ambil semua jadwal milik PO
  getAdminTrips: async (date?: string) => {
    const { data } = await api.get("/trips/admin", { params: { date } });
    return data;
  },
  
  create: async (payload: any) => {
    const { data } = await api.post("/trips", payload);
    return data;
  },

  // FIX: Tambahkan fungsi update yang memanggil PATCH /trips/:id
  update: async (id: string, payload: any) => {
    const { data } = await api.patch(`/trips/${id}`, payload);
    return data;
  },
  // FIX: Tambahkan ini agar tidak error "Property does not exist"
  updateStatus: async (id: string, status: string) => {
    const { data } = await api.patch(`/trips/${id}/status`, { status });
    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/trips/${id}`);
  },

  // Mengambil manifest dari ReportController sesuai kode backend terbaru kamu
  getManifest: async (tripId: string) => {
    const { data } = await api.get(`/reports/manifest/${tripId}`);
    return data;
  }
};