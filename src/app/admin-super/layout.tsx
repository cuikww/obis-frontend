"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { 
  LayoutDashboard, 
  Bus, 
  MessageSquare, 
  LogOut, 
  ShieldCheck 
} from 'lucide-react';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const menuItems = [
    { name: 'Dashboard', path: '/admin-super/dashboard', icon: LayoutDashboard },
    { name: 'Kelola Akun PO', path: '/admin-super/po-accounts', icon: Bus },
    { name: 'Laporan Keluhan', path: '/admin-super/complaints', icon: MessageSquare },
  ];

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari Panel Super Admin?")) {
      logout();
      window.location.href = '/login';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans text-black">
      <aside className="w-72 bg-zinc-950 text-white flex flex-col fixed h-full z-50 border-r-4 border-black">
        <div className="p-8 border-b border-zinc-800 bg-zinc-900">
          <h1 className="text-3xl font-black italic tracking-tighter uppercase text-yellow-400">
            Lalo<span className="text-white">Bus</span>
          </h1>
          <p className="text-[10px] text-zinc-500 font-bold mt-2 flex items-center gap-2">
            <ShieldCheck size={12} className="text-yellow-500" /> PANEL SUPER ADMIN
          </p>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.path);
            return (
              <Link 
                key={item.name} 
                href={item.path} 
                className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-xs font-black uppercase transition-all ${
                  isActive 
                    ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' 
                    : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 bg-zinc-900 border-t border-zinc-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-black font-black uppercase border-2 border-black">
              {user?.email?.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] font-black text-yellow-400 uppercase">Administrator</p>
              <p className="text-[11px] text-zinc-300 font-bold truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="w-full py-4 rounded-xl text-[10px] font-black uppercase border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <LogOut size={16} /> Keluar Akun
          </button>
        </div>
      </aside>
      <div className="flex-1 ml-72">
        <main className="p-10">{children}</main>
      </div>
    </div>
  );
}