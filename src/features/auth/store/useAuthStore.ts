"use client";
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      
      setAuth: (user, token) => {
        // 1. Update state di Zustand
        set({ user, token });

        // 2. Simpan di Cookie agar bisa dibaca oleh Middleware (Server Side)
        // Pastikan path: '/' agar cookie bisa diakses dari semua rute
        Cookies.set('token', token, { expires: 7, path: '/' });
        Cookies.set('user_role', user.role.toLowerCase(), { expires: 7, path: '/' });
      },

      logout: () => {
        set({ user: null, token: null });
        
        // Bersihkan Cookie secara eksplisit
        Cookies.remove('token', { path: '/' });
        Cookies.remove('user_role', { path: '/' });

        // Bersihkan Storage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-storage');
        }
        useAuthStore.persist.clearStorage();
      },
    }),
    { 
      name: 'auth-storage',
      // Opsional: menentukan apa saja yang disimpan di localStorage
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);