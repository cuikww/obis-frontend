import { api } from "@/lib/axios";

export const marketingApi = {
  // Mengambil semua review khusus untuk PO yang sedang login
  getAdminReviews: async () => {
    const { data } = await api.get("/reviews/admin");
    return data;
  },

  // Membalas review pelanggan
  replyReview: async (id: string, replyComment: string) => {
    const { data } = await api.post(`/reviews/${id}/reply`, { replyComment });
    return data;
  }
};