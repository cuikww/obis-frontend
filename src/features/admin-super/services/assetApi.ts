import { api } from "@/lib/axios";
import { Facility, BusType , Terminal, Bus} from "../types";

export const superAdminAssetApi = {
  // --- FASILITAS ---
  getFacilities: async (poBusId?: string): Promise<Facility[]> => {
    const params = poBusId && poBusId !== 'ALL' ? { poBusId } : {};
    const { data } = await api.get("/facilities", { params });
    return data;
  },
  createFacility: async (payload: { name: string; poBusId?: string }) => {
    const { data } = await api.post("/facilities", payload);
    return data;
  },
  updateFacility: async (id: string, name: string) => {
    const { data } = await api.patch(`/facilities/${id}`, { name });
    return data;
  },
  deleteFacility: async (id: string) => {
    await api.delete(`/facilities/${id}`);
  },

  // --- TIPE BUS ---
  getBusTypes: async (poBusId?: string): Promise<BusType[]> => {
    const params = poBusId && poBusId !== 'ALL' ? { poBusId } : {};
    const { data } = await api.get("/bus-types", { params });
    return data;
  },
  createBusType: async (payload: { name: string; description?: string; poBusId?: string }) => {
    const { data } = await api.post("/bus-types", payload);
    return data;
  },
  updateBusType: async (id: string, payload: { name?: string; description?: string }) => {
    const { data } = await api.patch(`/bus-types/${id}`, payload);
    return data;
  },
  deleteBusType: async (id: string) => {
    await api.delete(`/bus-types/${id}`);
  },

  // --- TERMINAL ---
  getTerminals: async (poBusId?: string): Promise<Terminal[]> => {
    const params = poBusId && poBusId !== 'ALL' ? { poBusId } : {};
    const { data } = await api.get("/terminals", { params });
    return data;
  },
  createTerminal: async (payload: any) => {
    const { data } = await api.post("/terminals", payload);
    return data;
  },
  updateTerminal: async (id: string, payload: any) => {
    const { data } = await api.patch(`/terminals/${id}`, payload);
    return data;
  },
  deleteTerminal: async (id: string) => {
    await api.delete(`/terminals/${id}`);
  },

  // --- BUS (ARMADA) ---
  getBuses: async (poBusId?: string): Promise<Bus[]> => {
    const params = poBusId && poBusId !== 'ALL' ? { poBusId } : {};
    const { data } = await api.get("/bus", { params });
    return data;
  },
  createBus: async (payload: any) => {
    const { data } = await api.post("/bus", payload);
    return data;
  },
  updateBus: async (id: string, payload: any) => {
    const { data } = await api.patch(`/bus/${id}`, payload);
    return data;
  },
  deleteBus: async (id: string) => {
    await api.delete(`/bus/${id}`);
  },
  updateBusLayout: async (id: string, seatLayout: any) => {
    const { data } = await api.patch(`/bus/${id}/layout`, { seatLayout });
    return data;
  },
  addBusImage: async (busId: string, payload: { url: string; type: string }) => {
    const { data } = await api.post(`/bus/${busId}/images`, payload);
    return data;
  },
  deleteBusImage: async (imageId: string) => {
    await api.delete(`/bus/images/${imageId}`);
  },
};