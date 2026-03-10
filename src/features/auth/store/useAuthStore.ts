"use client";
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import Cookies from 'js-cookie';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void; 
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      
      setAuth: (user, token) => {
        set({ user, token });
        Cookies.set('token', token, { expires: 7, path: '/' });
        Cookies.set('user_role', user.role.toLowerCase(), { expires: 7, path: '/' });
      },
      setUser: (user) => {
        set({ user });
        Cookies.set('user_role', user.role.toLowerCase(), { expires: 7, path: '/' });
      },

      logout: () => {
        set({ user: null, token: null });
        Cookies.remove('token', { path: '/' });
        Cookies.remove('user_role', { path: '/' });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-storage');
        }
        useAuthStore.persist.clearStorage();
      },
    }),
    { 
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);