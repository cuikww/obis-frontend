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