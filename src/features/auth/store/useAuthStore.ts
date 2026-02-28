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
        set({ user, token });
        // PENTING: Gunakan path: '/' agar cookie bisa diakses/dihapus dari mana saja
        Cookies.set('token', token, { expires: 7, path: '/' });
        Cookies.set('user_role', user.role, { expires: 7, path: '/' });
      },
      logout: () => {
        // 1. Bersihkan State
        set({ user: null, token: null });
        
        // 2. Bersihkan Cookie dengan path eksplisit
        Cookies.remove('token', { path: '/' });
        Cookies.remove('user_role', { path: '/' });

        // 3. Paksa hapus dari localStorage
        localStorage.removeItem('auth-storage');
        
        // 4. Clear persist storage (Zustand helper)
        useAuthStore.persist.clearStorage();
      },
    }),
    { name: 'auth-storage' }
  )
);