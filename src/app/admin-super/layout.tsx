"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { 
  LayoutDashboard, 
  Building2, 
  MessageSquare, 
  LogOut, 
  ShieldCheck,
  Menu,
  X,
  Package,
  ChevronDown,
  CalendarDays,
  BarChart3,
  WalletCards
} from 'lucide-react';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAssetMenuOpen, setIsAssetMenuOpen] = useState(pathname.includes('/assets'));

  // Pastikan Anda mengimpor CalendarDays dari 'lucide-react'

  const menuItems = [
    { name: 'Dashboard', path: '/admin-super/dashboard', icon: LayoutDashboard },
    { name: 'Kelola Akun PO', path: '/admin-super/po-accounts', icon: Building2 },
    { name: 'Jadwal & Trip', path: '/admin-super/trips', icon: CalendarDays },
    { name: 'Transaksi', path:'/admin-super/transactions', icon: BarChart3},
    { name: 'Pencairan Dana', path:'/admin-super/withdrawals', icon: WalletCards},
    { name: 'Laporan Keluhan', path: '/admin-super/complaints', icon: MessageSquare },
  ];

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari Panel Super Admin?")) {
      logout();
      window.location.href = '/login';
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-100 font-sans text-black relative">
      
      {/* MOBILE HEADER */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-zinc-950 text-white z-[60] flex items-center justify-between px-6 border-b-2 border-yellow-400">
        <h1 className="text-xl font-black italic uppercase text-yellow-400">
          Lalo<span className="text-white">Bus</span>
        </h1>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 bg-zinc-800 text-yellow-400 rounded-lg border border-zinc-700 active:scale-95 transition-all"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* SIDEBAR OVERLAY */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-[70] lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed lg:sticky top-0 left-0 h-screen z-[80] bg-zinc-950 text-white flex flex-col border-r-4 border-black transition-transform duration-300 ease-in-out
        w-72
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 border-b border-zinc-800 bg-zinc-900 relative">
          <h1 className="text-3xl font-black italic tracking-tighter uppercase text-yellow-400">
            Lalo<span className="text-white">Bus</span>
          </h1>
          <p className="text-[10px] text-zinc-500 font-bold mt-2 flex items-center gap-2">
            <ShieldCheck size={12} className="text-yellow-500" /> PANEL SUPER ADMIN
          </p>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden absolute top-8 right-6 text-zinc-500 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.path);
            return (
              <Link 
                key={item.name} 
                href={item.path} 
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-4 px-6 py-4 rounded-2xl text-xs font-black uppercase transition-all border-2 ${
                  isActive 
                    ? 'bg-yellow-400 text-black border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                    : 'text-zinc-500 border-transparent hover:text-white hover:bg-zinc-900'
                }`}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            );
          })}

          {/* MENU KELOLA ASET (Dropdown) */}
          <div className="pt-2">
            <button 
              onClick={() => setIsAssetMenuOpen(!isAssetMenuOpen)}
              className={`w-full flex items-center justify-between gap-4 px-6 py-4 rounded-2xl text-xs font-black uppercase transition-all border-2 ${
                  pathname.includes('/assets') 
                    ? 'bg-yellow-400 text-black border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                    : 'text-zinc-500 border-transparent hover:text-white hover:bg-zinc-900'
                }`}
            >
              <div className="flex items-center gap-4">
                <Package size={18} /> KELOLA ASET
              </div>
              <ChevronDown size={16} className={`transition-transform duration-200 ${isAssetMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isAssetMenuOpen && (
              <div className="mt-2 ml-4 pl-4 border-l-2 border-zinc-800 space-y-2">
                {/* Tambahan Menu Bus */}
                <Link 
                  href="/admin-super/assets/buses"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                    pathname === '/admin-super/assets/buses' ? 'text-yellow-400 bg-zinc-900' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  Data Bus (Armada)
                </Link>
                <Link 
                  href="/admin-super/assets/facilities"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                    pathname === '/admin-super/assets/facilities' ? 'text-yellow-400 bg-zinc-900' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  Fasilitas Armada
                </Link>
                <Link 
                  href="/admin-super/assets/bus-types"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                    pathname === '/admin-super/assets/bus-types' ? 'text-yellow-400 bg-zinc-900' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  Tipe Bus
                </Link>
                <Link 
                  href="/admin-super/assets/terminals"
                  onClick={() => setIsSidebarOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
                    pathname === '/admin-super/assets/terminals' ? 'text-yellow-400 bg-zinc-900' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  Rute & Terminal
                </Link>
              </div>
            )}
          </div>
        </nav>

        <div className="p-6 bg-zinc-900 border-t border-zinc-800">
          <button 
            onClick={handleLogout} 
            className="w-full py-4 rounded-xl text-[10px] font-black uppercase border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2 active:translate-y-1"
          >
            <LogOut size={16} /> Keluar Akun
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="p-4 md:p-10 transition-all mt-16 lg:mt-0">
          {children}
        </main>
      </div>
    </div>
  );
}