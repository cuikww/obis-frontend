export interface PoBus {
  id: string;
  name: string;
  address: string;
  contactNumber: string; // Sesuai data backend
  secretKey: string;
  createdAt: string;
  updatedAt: string;
  description?: string;
}

export interface CreatePoBusDto {
  name: string;
  address: string;
  contactNumber: string; // Gunakan ini, bukan phone/email
  description?: string;
} 