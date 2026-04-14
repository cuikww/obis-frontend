// src/features/admin-po/types.ts

export interface UpdatePORequest {
  name: string;
  address: string;
  contactNumber: string;
  description: string;
  email: string; 
  logoUrl?: string;
  refundDeadlineHours?: number;
}

export interface POBus extends UpdatePORequest {
  id: string;
  secretKey?: string;
  createdAt?: string;
  updatedAt?: string;
  refundDeadlineHours?: number;
}

export interface Terminal {
  id: string;
  name: string;
  address: string;
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
  poBus: { id: string; name: string } | null; // null jika terminal umum
}

export interface CreateTerminalDto {
  name: string;
  address: string;
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
}

// Untuk API Wilayah Indonesia
export interface Region {
  id: string; // Emsifa menggunakan id (angka string)
  name: string;
}