"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { LogOut, Search as SearchIcon, Loader2, Ticket, Copy, Check, HelpCircle, AlertOctagon } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [uniqueCities, setUniqueCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [promos, setPromos] = useState<any[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [originCity, setOriginCity] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [date, setDate] = useState('');
  const [pax, setPax] = useState('1');

  // REDIREKSI BERDASARKAN ROLE
  useEffect(() => {
    if (user) {
      if (user.role === 'admin-po') {
        router.replace('/admin-po/dashboard');
      } else if (user.role === 'super-admin') {
        router.replace('/admin-super/dashboard');
      }
    }
  }, [user, router]);

  useEffect(() => {
    Promise.all([
      customerApi.getTerminals(),
      customerApi.getPublicPromos().catch(() => [])
    ]).then(([terminalsData, promosData]) => {
      const cities = Array.from(new Set(terminalsData.map((t: any) => t.cityName))) as string[];
      setUniqueCities(cities.sort());
      setPromos(promosData);
      setLoading(false);
    });
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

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

  // Jangan tampilkan beranda jika sedang proses redirecting
  if (user && user.role !== 'customer') return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans pb-20">
      {/* NAVBAR */}
      <nav className="flex justify-between items-center h-20 bg-white px-6 lg:px-20 border-b-4 border-black sticky top-0 z-50">
        <span className="font-black text-2xl tracking-tighter uppercase italic">LaloBus</span>
        
        <div className="flex items-center gap-4">
          <Link href="/guide" className="hidden md:flex items-center gap-2 font-black text-xs uppercase hover:text-yellow-500 transition-colors mr-2">
            <HelpCircle size={16} /> Panduan
          </Link>

          {user ? (
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/history" className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase italic hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <Ticket size={16} className="text-blue-600" />
                <span className="hidden sm:inline">Tiket Saya</span>
              </Link>

              <div className="h-10 w-10 bg-yellow-400 border-2 border-black rounded-full flex items-center justify-center font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <button onClick={handleLogout} className="bg-red-500 text-white p-2.5 rounded-xl border-2 border-black hover:bg-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="bg-white px-6 py-2.5 rounded-xl border-2 border-black font-black text-sm uppercase italic hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              Masuk / Daftar
            </Link>
          )}
        </div>
      </nav>

      <header className="flex flex-col items-center px-6 py-20 bg-yellow-400 border-b-4 border-black">
        <h2 className="font-black text-5xl lg:text-7xl text-center mb-4 uppercase leading-none tracking-tighter">GAS KE MANA <br/> HARI INI?</h2>
        <p className="font-bold text-black/60 text-center max-w-md italic uppercase text-sm tracking-widest">Partner Perjalanan Terbaik Se-NTB</p>
      </header>

      <section className="px-6 -mt-10 mb-16 relative z-10">
        <form onSubmit={handleSearch} className="max-w-6xl mx-auto bg-white p-6 lg:p-8 rounded-3xl border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {searchFields.map((field) => (
              <div key={field.id} className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">{field.label}</label>
                <div className="relative flex items-center h-14 bg-zinc-50 rounded-xl border-2 border-black focus-within:bg-yellow-50 px-4">
                  <span className="text-lg mr-2 select-none">{field.icon}</span>
                  {field.type === 'select_city' ? (
                    <select required value={field.value} onChange={(e) => field.setter(e.target.value)} className="w-full bg-transparent font-bold outline-none uppercase text-sm text-black">
                      <option value="">Pilih...</option>
                      {uniqueCities.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  ) : field.type === 'select_pax' ? (
                    <select value={field.value} onChange={(e) => field.setter(e.target.value)} className="w-full bg-transparent font-bold outline-none text-sm text-black">
                      {[1,2,3,4].map(n => <option key={n} value={n}>{n} Kursi</option>)}
                    </select>
                  ) : (
                    <input required type="date" value={field.value} min={new Date().toISOString().split('T')[0]} onChange={(e) => field.setter(e.target.value)} className="w-full bg-transparent font-bold outline-none uppercase text-sm text-black" />
                  )}
                </div>
              </div>
            ))}
            <button type="submit" disabled={loading} className="lg:mt-5.5 h-14 bg-black text-white font-black rounded-xl hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] uppercase flex items-center justify-center gap-2">
              {loading ? <Loader2 className="animate-spin" size={20} /> : <SearchIcon size={20} />} Cari Tiket
            </button>
          </div>
        </form>
      </section>

      {/* BANNER PROMO */}
      {promos.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 mb-16 flex flex-col gap-6">
          <h3 className="text-black text-2xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4">Promo Sedang Berjalan</h3>
          <div className="flex overflow-x-auto md:justify-center gap-6 pb-6 pt-2 custom-scrollbar snap-x">
            {promos.map((promo, index) => {
              const bgColors = ['bg-yellow-400', 'bg-black text-white', 'bg-blue-500 text-white', 'bg-emerald-400'];
              const styleIdx = index % bgColors.length;

              return (
                <div key={promo.id} className={`min-w-75 md:min-w-[320px] h-44 ${bgColors[styleIdx]} rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-center items-center p-6 snap-center relative overflow-hidden group`}>
                    <div className="absolute top-0 left-0 right-0 py-2 bg-black/10 border-b-2 border-black/20 text-center">
                       <span className="text-[9px] font-black uppercase tracking-widest italic">
                         Khusus PO {promo.poBus?.name}
                       </span>
                    </div>

                    <p className="font-black uppercase text-3xl tracking-tighter mt-4">DISKON {promo.discountPercentage}%</p>
                    
                    <button 
                      onClick={() => handleCopy(promo.code)}
                      className="mt-3 bg-white text-black px-4 py-2 rounded-xl border-2 border-black flex items-center gap-2 hover:bg-zinc-100 transition-all active:translate-y-0.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <span className="font-black text-xs tracking-widest">{promo.code}</span>
                      {copiedCode === promo.code ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                    </button>
                    
                    <p className="text-[8px] font-bold uppercase mt-3 opacity-60">Klik untuk salin kode</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}