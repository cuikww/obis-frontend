import { api } from "@/lib/axios";
import { SearchParams, TripResponse } from "../types";

export const customerApi = {
  // Mengambil daftar terminal untuk form pencarian
  getTerminals: async () => {
    const { data } = await api.get("/terminals/public");
    return data;
  },

  // Mencari jadwal trip
  searchTrips: async (params: SearchParams): Promise<TripResponse[]> => {
    const { data } = await api.get("/trips/search", { params });
    return data;
  },

  // Memesan tiket
  createBooking: async (payload: any) => {
    const { data } = await api.post("/bookings", payload);
    return data;
  },

  getOrderHistory: async () => {
    const { data } = await api.get('/bookings/history');
    return data;
  },

  getReviews: async (poBusId: string) => {
    const { data } = await api.get(`/reviews?poBusId=${poBusId}`);
    return data;
  },

  createReview: async (payload: { poBusId: string, rating: number, comment: string }) => {
    const { data } = await api.post('/reviews', payload);
    return data;
  },
  // Mengambil detail satu booking
  getBooking: async (bookingCode: string) => {
    const { data } = await api.get(`/bookings/${bookingCode}`);
    return data;
  },
  // Mengajukan refund
  requestRefund: async (bookingCode: string, reason: string) => {
    const { data } = await api.post(`/bookings/refund-request/${bookingCode}`, { reason });
    return data;
  },
  getPopularRoutes: async (limit = 6) => {
    const { data } = await api.get('/trips/popular-routes', { params: { limit } });
    return data as { originCity: string; destinationCity: string; minPrice: number; tripCount: number; durationHours: number }[];
  },
  getAllReviews: async () => {
    const { data } = await api.get('/reviews');
    return data;
  },
  getPublicPromos: async () => {
    const { data } = await api.get('/promos/public');
    return data;
  },

  // Tambahkan ini ke dalam object customerApi
  updateProfile: async (payload: { name: string; phone: string }) => {
  const { data } = await api.patch("/users/profile", payload);
  // Backend return { statusCode, message, data: { ...user } }
  return data.data; 
},
};