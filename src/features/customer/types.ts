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

// ✅ TAMBAHKAN INI: Untuk menangani data Promo dari Backend
export interface Promo {
  id: string;
  code: string;
  discountPercentage: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  usageCount: number;
  poBus: {
    id: string;
    name: string;
  };
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  busType: { 
    name: string; 
    description: string 
  };
  facilities: Facility[]; 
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

// ✅ TAMBAHKAN/PASTIKAN INI: Agar Profile Page bisa akses field phone
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  phone: string | null; // Penting untuk fitur Edit Profil
  createdAt: string;
  updatedAt: string;
}

export interface Complaint {
  id: string;
  subject: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateComplaintDto {
  subject: string;
  description: string;
}