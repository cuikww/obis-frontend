"use client";
import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { LogOut, User as UserIcon, Search as SearchIcon } from 'lucide-react';

export default function HomePage() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    if (confirm("Apakah kamu yakin ingin keluar dari LaloBus?")) {
      logout();
      // Me-refresh halaman agar state benar-benar bersih kembali ke tampilan tamu
      window.location.href = '/'; 
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans">
      {/* NAVBAR */}
      <nav className="flex justify-between items-center h-20 bg-white px-6 lg:px-20 border-b-4 border-black sticky top-0 z-50">
        <span className="font-black text-2xl tracking-tighter uppercase italic">LaloBus</span>
        
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              {/* TAMPILAN USER SAAT LOGIN */}
              <div className="hidden md:flex flex-col items-end mr-2">
                <p className="text-[10px] font-black uppercase text-gray-400 leading-none mb-1">Penumpang</p>
                <p className="font-bold text-sm leading-none">{user.name}</p>
              </div>
              
              <div className="h-10 w-10 bg-yellow-400 border-2 border-black rounded-full flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {user.name.charAt(0).toUpperCase()}
              </div>

              {/* TOMBOL LOGOUT */}
              <button 
                onClick={handleLogout}
                className="bg-red-500 text-white p-2.5 rounded-xl border-2 border-black hover:bg-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
                title="Keluar"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            /* TAMPILAN SAAT TAMU */
            <Link href="/login" className="bg-white px-6 py-2.5 rounded-xl border-2 border-black font-black text-sm hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5">
              Masuk / Daftar
            </Link>
          )}
        </div>
      </nav>

      {/* HERO */}
      <header className="flex flex-col items-center px-6 py-20 bg-yellow-400 border-b-4 border-black">
        <h2 className="font-black text-5xl lg:text-7xl text-center mb-4 uppercase leading-none tracking-tighter">
          GAS KE MANA <br/> HARI INI?
        </h2>
        <p className="font-bold text-black/60 text-center max-w-md italic uppercase text-sm tracking-widest">Partner Perjalanan Terbaik Se-NTB</p>
      </header>

      {/* SEARCH BOX */}
      <section className="px-6 -mt-10 mb-20">
        <div className="max-w-6xl mx-auto bg-white p-6 lg:p-8 rounded-2xl border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {[ 
              { label: 'Asal', icon: '📍', placeholder: 'Mataram' },
              { label: 'Tujuan', icon: '🏁', placeholder: 'Bima' },
              { label: 'Tanggal', icon: '📅', type: 'date' },
              { label: 'Kursi', icon: '👤', type: 'select' }
            ].map((field, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">{field.label}</label>
                <div className="relative flex items-center h-14 bg-gray-50 rounded-xl border-2 border-gray-200 focus-within:border-black focus-within:bg-white transition-all px-4">
                  <span className="text-lg mr-2 select-none">{field.icon}</span>
                  {field.type === 'select' ? (
                    <select className="w-full bg-transparent font-bold outline-none cursor-pointer">
                      <option>1 Kursi</option>
                      <option>2 Kursi</option>
                      <option>3 Kursi</option>
                    </select>
                  ) : (
                    <input 
                      type={field.type || 'text'} 
                      placeholder={field.placeholder}
                      className="w-full bg-transparent font-bold outline-none placeholder:text-gray-300"
                    />
                  )}
                </div>
              </div>
            ))}

            <button className="lg:mt-5 h-14 bg-black text-white font-black rounded-xl hover:bg-yellow-500 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] uppercase flex items-center justify-center gap-2">
              <SearchIcon size={20} /> Cari Tiket
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}