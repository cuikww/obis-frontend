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
  }
};