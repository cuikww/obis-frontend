"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { LogOut, Search as SearchIcon, Loader2, Ticket } from 'lucide-react'; // Tambahkan Ticket icon

export default function HomePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [uniqueCities, setUniqueCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [originCity, setOriginCity] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [date, setDate] = useState('');
  const [pax, setPax] = useState('1');

  useEffect(() => {
    customerApi.getTerminals().then(data => {
      const cities = Array.from(new Set(data.map((t: any) => t.cityName))) as string[];
      setUniqueCities(cities.sort());
      setLoading(false);
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originCity || !destinationCity || !date) return alert("Lengkapi data pencarian.");
    if (originCity === destinationCity) return alert("Kota asal dan tujuan tidak boleh sama.");
    router.push(`/search?origin=${encodeURIComponent(originCity)}&destination=${encodeURIComponent(destinationCity)}&date=${date}&pax=${pax}`);
  };

  const handleLogout = () => {
    if (confirm("Apakah kamu yakin ingin keluar dari LaloBus?")) {
      logout();
      window.location.href = '/'; 
    }
  };

  const searchFields = [ 
    { id: 'origin', label: 'Asal', icon: '📍', type: 'select_city', value: originCity, setter: setOriginCity },
    { id: 'destination', label: 'Tujuan', icon: '🏁', type: 'select_city', value: destinationCity, setter: setDestinationCity },
    { id: 'date', label: 'Tanggal', icon: '📅', type: 'date', value: date, setter: setDate },
    { id: 'pax', label: 'Kursi', icon: '👤', type: 'select_pax', value: pax, setter: setPax }
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans">
      {/* NAVBAR */}
      <nav className="flex justify-between items-center h-20 bg-white px-6 lg:px-20 border-b-4 border-black sticky top-0 z-50">
        <span className="font-black text-2xl tracking-tighter uppercase italic">LaloBus</span>
        
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-2 md:gap-4">
              {/* TOMBOL TIKET SAYA (BARU) */}
              <Link 
                href="/history" 
                className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase italic hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
              >
                <Ticket size={16} className="text-blue-600" />
                <span className="hidden sm:inline">Tiket Saya</span>
              </Link>

              <div className="h-8 w-0.5 bg-black/10 mx-1 hidden md:block"></div>

              <div className="hidden md:flex flex-col items-end">
                <p className="text-[10px] font-black uppercase text-gray-400 leading-none mb-1">Penumpang</p>
                <p className="font-bold text-sm leading-none">{user.name}</p>
              </div>
              
              <div className="h-10 w-10 bg-yellow-400 border-2 border-black rounded-full flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <button 
                onClick={handleLogout}
                className="bg-red-500 text-white p-2.5 rounded-xl border-2 border-black hover:bg-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
                title="Keluar"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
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
      <section className="px-6 -mt-10 mb-20 relative z-50">
        <form onSubmit={handleSearch} className="max-w-6xl mx-auto bg-white p-6 lg:p-8 rounded-2xl border-4 border-black shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {searchFields.map((field) => (
              <div key={field.id} className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-gray-400 ml-1">{field.label}</label>
                <div className="relative flex items-center h-14 bg-gray-50 rounded-xl border-2 border-gray-200 focus-within:border-black focus-within:bg-white transition-all px-4">
                  <span className="text-lg mr-2 select-none">{field.icon}</span>
                  
                  {field.type === 'select_city' ? (
                    <select required value={field.value} onChange={(e) => field.setter(e.target.value)} className="w-full bg-transparent font-bold outline-none cursor-pointer uppercase text-sm md:text-base">
                      <option value="" className="normal-case text-gray-300">Pilih {field.label}...</option>
                      {uniqueCities.map(c => <option key={`${field.id}-${c}`} value={c}>{c}</option>)}
                    </select>
                  ) : field.type === 'select_pax' ? (
                    <select value={field.value} onChange={(e) => field.setter(e.target.value)} className="w-full bg-transparent font-bold outline-none cursor-pointer text-sm md:text-base">
                      <option value="1">1 Kursi</option>
                      <option value="2">2 Kursi</option>
                      <option value="3">3 Kursi</option>
                      <option value="4">4 Kursi</option>
                    </select>
                  ) : (
                    <input 
                      required
                      type="date" 
                      value={field.value}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => field.setter(e.target.value)}
                      className="w-full bg-transparent font-bold outline-none uppercase min-w-0 text-sm md:text-base"
                    />
                  )}
                </div>
              </div>
            ))}

            <button type="submit" disabled={loading} className="lg:mt-5.5 h-14 bg-black text-white font-black rounded-xl hover:bg-yellow-500 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] uppercase flex items-center justify-center gap-2">
              {loading ? <Loader2 className="animate-spin" size={20} /> : <SearchIcon size={20} />} Cari Tiket
            </button>

          </div>
        </form>
      </section>
    </div>
  );
}