"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, Bus, Ticket, BarChart3, 
  MessageSquare, Settings, LogOut, ChevronRight, FileText 
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import AlertModal from '@/components/ui/AlertModal';

export default function AdminPOLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore(); 
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  const handleLogout = () => {
    // Karena AlertModal kita baru mendukung satu tombol, 
    // untuk konfirmasi logout sementara tetap menggunakan confirm bawaan agar fungsional
    if (confirm("Apakah Anda yakin ingin keluar dari sistem LaloBus?")) {
      logout();
      window.location.href = '/login';
    }
  };

  const menuGroups = [
    {
      group: "Utama",
      items: [{ name: 'Dashboard', path: '/admin-po/dashboard', icon: LayoutDashboard }]
    },
    {
      group: "Operasional",
      items: [
        { name: 'Manajemen Aset', path: '/admin-po/assets/buses', icon: Bus },
        { name: 'Manajemen Tiket', path: '/admin-po/tickets', icon: Ticket },
        { name: 'Manajemen Pembatalan', path: '/admin-po/refunds', icon: FileText },
      ]
    },
    {
      group: "Keuangan",
      items: [{ name: 'Laporan Transaksi', path: '/admin-po/finance', icon: BarChart3 }]
    },
    {
      group: "Marketing",
      items: [{ name: 'Ulasan & Promo', path: '/admin-po/marketing', icon: MessageSquare }]
    },
    {
      group: "Akun",
      items: [{ name: 'Pengaturan PO', path: '/admin-po/profile', icon: Settings }]
    }
  ];

  return (
    <div className="flex min-h-screen bg-white text-black font-sans">
      <AlertModal 
        isOpen={alertConfig.isOpen} 
        title={alertConfig.title} 
        message={alertConfig.message} 
        type={alertConfig.type} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />
      <aside className="w-72 bg-gray-50 border-r-4 border-black flex flex-col sticky top-0 h-screen">
        <div className="p-8 bg-yellow-400 border-b-4 border-black">
          <h1 className="text-2xl font-black italic uppercase tracking-tighter leading-none truncate">
            {user?.name || "LALOBUS"}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-black/60">Admin Pusat</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {menuGroups.map((group, i) => (
            <div key={i}>
              <h3 className="px-4 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mb-3 underline decoration-yellow-400 decoration-2">
                {group.group}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname.startsWith(item.path);
                  return (
                    <Link key={item.path} href={item.path}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl font-bold transition-all border-2 ${
                        isActive ? 'bg-black text-white border-black shadow-[4px_4px_0px_0px_rgba(250,204,21,1)]' : 'border-transparent hover:bg-white hover:border-black'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={18} />
                        <span className="text-sm uppercase tracking-tight">{item.name}</span>
                      </div>
                      {isActive && <ChevronRight size={14} />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t-4 border-black bg-white">
          <div className="mb-4 px-4 py-3 bg-zinc-100 rounded-xl border-2 border-black flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-yellow-400 border-2 border-black flex items-center justify-center font-black text-xs uppercase">
                {user?.email?.charAt(0)}
             </div>
             <div className="overflow-hidden">
                <p className="text-[10px] font-black truncate uppercase">{user?.email}</p>
             </div>
          </div>
          <button onClick={handleLogout} className="flex items-center justify-center gap-3 px-4 py-3 w-full font-black uppercase text-sm text-red-600 border-2 border-red-600 hover:bg-red-600 hover:text-white transition-all rounded-xl shadow-[4px_4px_0px_0px_rgba(220,38,38,0.2)]">
            <LogOut size={18} /> Keluar Akun
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden bg-white">{children}</main>
    </div>
  );
}