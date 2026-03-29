import axios from 'axios';
import Cookies from 'js-cookie';

export const api = axios.create({
  // Jangan gunakan fallback HTTP hardcoded untuk produksi
  baseURL: process.env.NEXT_PUBLIC_API_URL, 
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tambahkan pengecekan log (opsional untuk debugging)
if (!process.env.NEXT_PUBLIC_API_URL) {
  console.warn("PERINGATAN: NEXT_PUBLIC_API_URL tidak terdeteksi!");
}

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});