// src/features/customer/types.ts

export interface SearchParams {
  originCity: string;
  destinationCity: string;
  departureDate: string;
  pax?: string;
}

export interface Facility {
  id: string;
  name: string;
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  busType: { 
    name: string; 
    description: string 
  };
  facilities: Facility[]; // ✅ HARUS ARRAY
  images: { 
    id: string; 
    url: string; 
    type: string 
  }[];
  seatLayout?: any;
}

export interface TripResponse {
  id: string;
  bus: Bus;
  poBus: { 
    id: string; 
    name: string; 
    logoUrl?: string | null;
    avgRating?: number | string; 
    reviewCount?: number;        
  };
  originTerminal: { id: string; name: string; cityName: string };
  destinationTerminal: { id: string; name: string; cityName: string };
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  status: string;
  bookedSeats: string[];
}