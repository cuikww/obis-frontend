"use client";
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SuperAdminState {
  activePoId: string;
  setActivePoId: (poId: string) => void;
}

export const useSuperAdminStore = create<SuperAdminState>()(
  persist(
    (set) => ({
      activePoId: 'ALL', // Default ke Mode Global
      setActivePoId: (id) => set({ activePoId: id }),
    }),
    { 
      name: 'super-admin-storage', // Disimpan di localStorage
    }
  )
);