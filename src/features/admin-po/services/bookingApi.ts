import { api } from '@/lib/axios';

export const bookingApi = {
  createOffline: async (payload: any) => {
    const { data } = await api.post("/bookings/offline", payload);
    return data;
  },
  updateOfflineTicket: async (ticketId: string, payload: any) => {
    const { data } = await api.patch(`/bookings/offline/ticket/${ticketId}`, payload);
    return data;
  },
  deleteOfflineTicket: async (ticketId: string) => {
    const { data } = await api.delete(`/bookings/offline/ticket/${ticketId}`);
    return data;
  },
  cancelBooking: async (bookingCode: string) => {
    const { data } = await api.post(`/bookings/cancel/${bookingCode}`);
    return data;
  },

  processRefund: async (bookingCode: string, payload: { 
    decision: 'APPROVE' | 'REJECT', 
    rejectionReason?: string,
    proofUrl?: string // Tambahkan field ini
  }) => {
    const { data } = await api.post(`/bookings/refund-process/${bookingCode}`, payload);
    return data;
  }
};