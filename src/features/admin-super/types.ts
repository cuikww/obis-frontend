export interface PoBus {
  id: string;
  name: string;
  address: string;
  contactNumber: string; // Sesuai kolom di backend
  secretKey: string;
  createdAt: string;
  updatedAt: string;
  description?: string;
}

export interface UpdatePoBusDto {
  name?: string;
  address?: string;
  contactNumber?: string;
  description?: string;
}
export interface CreatePoBusDto {
  name: string;
  address: string;
  contactNumber: string; // Sesuai dengan DTO di NestJS
}

export interface AdminComplaint {
  id: string;
  subject: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';
  adminResponse?: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface UpdateComplaintStatusDto {
  status: string;
  adminResponse: string;
}

export interface Facility {
  id: string;
  name: string;
  poBus: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
}

export interface BusType {
  id: string;
  name: string;
  description?: string;
  poBus: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
}

export interface Terminal {
  id: string;
  name: string;
  address: string;
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
  poBus: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
}

export interface BusImage {
  id: string;
  url: string;
  type: string;
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  seatLayout: any;
  poBus: {
    id: string;
    name: string;
  };
  busType: BusType;
  facilities: Facility[];
  images: BusImage[];
  createdAt: string;
}

export interface Trip {
  id: string;
  bus: { id: string; name: string; capacity: number; busType: { name: string } };
  originTerminal: { id: string; name: string; cityName: string };
  destinationTerminal: { id: string; name: string; cityName: string };
  poBus: { id: string; name: string };
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  status: 'SCHEDULED' | 'DEPARTED' | 'ARRIVED' | 'CANCELLED';
}