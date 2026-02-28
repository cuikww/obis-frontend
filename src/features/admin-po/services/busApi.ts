import { api } from "@/lib/axios";

export interface BusType {
  id: string;
  name: string;
  description: string;
  poBus: any;
}

export interface Facility {
  id: string;
  name: string;
  poBus: any;
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  seatLayout: any;
  busType: BusType;
  facilities: Facility[];
  images: any[];
}

export const busApi = {
  // Bus CRUD
  getAll: async () => {
    const { data } = await api.get<Bus[]>("/bus");
    return data;
  },
  create: async (payload: any) => {
    const { data } = await api.post("/bus", payload);
    return data;
  },
  update: async (id: string, payload: any) => {
    const { data } = await api.patch(`/bus/${id}`, payload);
    return data;
  },
  updateLayout: async (id: string, layout: any) => {
    const { data } = await api.patch(`/bus/${id}/layout`, { seatLayout: layout });
    return data;
  },
  delete: async (id: string) => {
    await api.delete(`/bus/${id}`);
  },

  // Master Data (Sinkron dengan Controller Backend kamu)
  getBusTypes: async () => {
    const { data } = await api.get<BusType[]>("/bus-types");
    return data;
  },
  getFacilities: async () => {
    const { data } = await api.get<Facility[]>("/facilities");
    return data;
  },
  addImage: async (busId: string, payload: { url: string; type: string }) => {
    const { data } = await api.post(`/bus/${busId}/images`, payload);
    return data;
  },
  
  deleteImage: async (imageId: string) => {
    const { data } = await api.delete(`/bus/images/${imageId}`);
    return data;
  }
};