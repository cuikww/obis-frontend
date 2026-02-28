import axios from 'axios';
import Cookies from 'js-cookie'; // Tambahkan ini

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://lalobus.online:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor Request
api.interceptors.request.use((config) => {
  // Ambil token dari Cookie (lebih cepat & sinkron dibanding localStorage/Zustand saat login)
  const token = Cookies.get('token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});