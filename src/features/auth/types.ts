export interface User {
  id: string;
  email: string;
  role: string;
  name: string;
  poBusId?: string;
  phone?: string;
}

export interface AuthResponse {
  access_token: string; // Gunakan snake_case sesuai kiriman backend
  user?: User;         // Beri tanda tanya (?) karena bisa saja tidak ada
}