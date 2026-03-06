"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TripResponse } from '@/features/customer/types';
import { customerApi } from '@/features/customer/services/customerApi';
import { useAuthStore } from '@/features/auth/store/useAuthStore';

export default function BookingPage({ params }: { params: { tripId: string } }) {
  const router = useRouter();
  const { user } = useAuthStore();
  const [trip, setTrip] = useState<TripResponse | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  
  // FIX: Umur dikosongkan (undefined) secara default agar placeholder terlihat
  const [passengers, setPassengers] = useState<{ name: string; age: number | string; seatNumber: string }[]>([]);

  useEffect(() => {
    const savedTrip = localStorage.getItem('selectedTrip');
    if (savedTrip) setTrip(JSON.parse(savedTrip));
    else router.push('/');
  }, [router]);

  useEffect(() => {
    setPassengers(prev => {
      const filtered = prev.filter(p => selectedSeats.includes(p.seatNumber));
      selectedSeats.forEach(seat => {
        if (!filtered.find(p => p.seatNumber === seat)) {
          // Umur default dikosongkan ('')
          filtered.push({ name: '', age: '', seatNumber: seat });
        }
      });
      return filtered;
    });
  }, [selectedSeats]);

  const toggleSeat = (seatLabel: string) => {
    if (trip?.bookedSeats.includes(seatLabel)) return;
    
    // FIX: Batasan 4 kursi DIHAPUS. Bisa pilih dinamis.
    setSelectedSeats(prev => {
      if (prev.includes(seatLabel)) return prev.filter(s => s !== seatLabel);
      return [...prev, seatLabel];
    });
  };

const handleBooking = async () => {
    if (selectedSeats.length === 0) return alert("Pilih minimal 1 kursi.");
    const missingData = passengers.find(p => !p.name || !p.age);
    if (missingData || !contactEmail || !contactPhone) return alert("Lengkapi data pemesan & penumpang secara lengkap.");
    
    if (!trip || !trip.id) return alert("Data jadwal tidak valid. Silakan ulangi pencarian.");

    try {
      const payload = { 
        tripId: trip.id, 
        contactEmail, 
        contactPhone, 
        passengers: passengers.map(p => ({ ...p, age: Number(p.age) })) 
      };

      const response = await customerApi.createBooking(payload);
      
      // FIX UTAMA ALUR PEMBAYARAN:
      // Redirect user ke URL Midtrans yang dikirimkan backend (Snap Redirect URL)
      if (response && response.redirect_url) {
        window.location.href = response.redirect_url; // 🚀 Arahkan ke Halaman Midtrans!
      } else {
        alert("Pemesanan berhasil, tapi gagal mendapatkan link pembayaran.");
        router.push('/history'); // Arahkan ke riwayat agar dia tahu statusnya
      }
      
    } catch (err: any) {
      alert("Gagal membuat pesanan: " + (err.response?.data?.message || err.message));
    }
  };
  if (!trip) return <div className="p-20 text-center font-bold">Memuat data...</div>;

  const formatRupiah = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  const totalPrice = selectedSeats.length * trip.basePrice;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-black">
      <nav className="h-20 bg-white border-b-4 border-black px-10 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-black tracking-tighter italic uppercase">LaloBus</h1>
        <div className="flex gap-2">
          <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">1</div>
          <div className="w-8 h-8 border-2 border-zinc-300 text-zinc-400 rounded-full flex items-center justify-center font-bold text-xs">2</div>
          <div className="w-8 h-8 border-2 border-zinc-300 text-zinc-400 rounded-full flex items-center justify-center font-bold text-xs">3</div>
        </div>
      </nav>

      <div className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full flex flex-col lg:flex-row gap-10 items-start">
        
        {/* KOLOM KIRI */}
        <div className="flex-1 flex flex-col gap-6 w-full">
          
          <div className="bg-white border-2 border-zinc-200 rounded-xl p-6">
            <h2 className="text-lg font-black uppercase border-b border-zinc-200 pb-2 mb-6">1. Pilih Kursi</h2>
            
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="p-4 bg-zinc-50 border-2 border-black rounded-xl inline-block shadow-inner">
                <div className="h-8 bg-zinc-200 flex items-center justify-center rounded mb-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Depan / Supir</div>
                
                {trip.bus.seatLayout?.grid && (
                  <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${trip.bus.seatLayout.cols}, minmax(0, 1fr))` }}>
                    {trip.bus.seatLayout.grid.map((row: any[], rIdx: number) => (
                      row.map((cell: any, cIdx: number) => {
                        const isBooked = trip.bookedSeats.includes(cell.label);
                        const isSelected = selectedSeats.includes(cell.label);
                        
                        if (cell.type === 'seat') {
                          return (
                            <button key={`${rIdx}-${cIdx}`} onClick={() => toggleSeat(cell.label)} disabled={isBooked}
                              className={`w-12 h-12 border-2 rounded flex items-center justify-center text-xs font-black transition-all ${
                                isBooked ? 'bg-red-500 border-black text-white opacity-50 cursor-not-allowed' :
                                isSelected ? 'bg-green-400 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' :
                                'bg-white border-black hover:bg-yellow-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]'
                              }`}
                            >{cell.label}</button>
                          )
                        }
                        return <div key={`${rIdx}-${cIdx}`} className="w-12 h-12"></div>;
                      })
                    ))}
                  </div>
                )}
                
                <div className="flex justify-center gap-4 mt-6 pt-4 border-t border-zinc-300 text-[10px] font-black uppercase text-zinc-500">
                  <span className="flex items-center gap-1"><div className="w-3 h-3 bg-white border border-black"></div> Tersedia</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 border border-black opacity-50"></div> Terisi</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-400 border border-black"></div> Dipilih</span>
                </div>
              </div>

              <div className="flex-1">
                <p className="text-sm font-bold text-zinc-500">Kursi Dipilih:</p>
                <p className="text-3xl font-black text-green-600">{selectedSeats.length > 0 ? selectedSeats.join(', ') : '-'}</p>
                <p className="text-xs font-bold text-zinc-400 mt-2">Bebas pilih kursi sesuai ketersediaan.</p>
              </div>
            </div>
          </div>

          <div className="bg-white border-2 border-zinc-200 rounded-xl p-6">
            <h2 className="text-lg font-black uppercase border-b border-zinc-200 pb-2 mb-6">2. Data Penumpang</h2>
            
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <div>
                <label className="text-xs font-black text-zinc-500 uppercase block mb-1">Email Pemesan</label>
                <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} className="w-full border-2 border-black bg-zinc-50 rounded-lg p-3 font-bold text-sm outline-none focus:bg-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" placeholder="Untuk kirim E-Ticket" />
              </div>
              <div>
                <label className="text-xs font-black text-zinc-500 uppercase block mb-1">No. HP (WhatsApp)</label>
                <input type="text" value={contactPhone} onChange={e => setContactPhone(e.target.value)} className="w-full border-2 border-black bg-zinc-50 rounded-lg p-3 font-bold text-sm outline-none focus:bg-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" placeholder="08xx-xxxx-xxxx" />
              </div>
            </div>

            {passengers.length === 0 ? (
              <div className="p-4 bg-yellow-50 border-2 border-black rounded-lg text-sm text-yellow-800 font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-center">Silakan pilih kursi di denah atas terlebih dahulu.</div>
            ) : (
              <div className="space-y-4">
                {/* FIX: Penambahan Header Tabel untuk Form Penumpang */}
                {/* Ganti 'hidden md:flex' dengan 'hidden md:flex' NAMUN pastikan urutannya benar dan tidak ada konflik dengan class lain */}
                <div className="hidden md:flex gap-4 px-2 text-[10px] font-black uppercase text-zinc-500">
                  <div className="w-12 text-center">Kursi</div>
                  <div className="flex-1">Nama Lengkap (Sesuai KTP)</div>
                  <div className="w-24 text-center">Umur</div>
                </div>

                {passengers.map((p, i) => (
                  <div key={p.seatNumber} className="flex flex-col md:flex-row gap-4 bg-zinc-50 p-4 border-2 border-black rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <div className="w-full md:w-12 h-12 bg-yellow-400 border-2 border-black rounded-lg flex items-center justify-center font-black text-lg shrink-0">
                      {p.seatNumber}
                    </div>
                    <input type="text" required value={p.name} onChange={e => { const np = [...passengers]; np[i].name = e.target.value; setPassengers(np); }} className="flex-1 border-2 border-black rounded-lg p-3 font-bold text-sm outline-none focus:bg-white" placeholder="Nama Lengkap Penumpang" />
                    
                    {/* FIX: Umur di-bind ke string kosong secara default, dan tipe number ditangkap dengan benar */}
                    <input type="number" required min="1" value={p.age} onChange={e => { const val = e.target.value; const np = [...passengers]; np[i].age = val === '' ? '' : Number(val); setPassengers(np); }} className="w-full md:w-24 border-2 border-black rounded-lg p-3 text-center font-bold text-sm outline-none focus:bg-white" placeholder="Umur" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* KOLOM KANAN */}
        <div className="w-full lg:w-96 shrink-0">
          <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-2xl overflow-hidden sticky top-28">
            <div className="p-6 bg-yellow-400 border-b-4 border-black">
              <h3 className="font-black text-xl italic uppercase mb-4 tracking-tighter">Rincian Harga</h3>
              <p className="text-xl font-black">{trip.poBus.name}</p>
              <p className="text-xs font-bold text-black/70 mt-1 uppercase">{new Date(trip.departureTime).toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'short' })} • {new Date(trip.departureTime).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })}</p>
              <p className="text-xs font-bold text-black/70 uppercase mt-1">{trip.originTerminal.cityName} &rarr; {trip.destinationTerminal.cityName}</p>
            </div>
            
            <div className="p-6 space-y-3 bg-zinc-50">
              <div className="flex justify-between text-sm font-bold">
                <span className="uppercase text-zinc-500">Tiket ({selectedSeats.length}x)</span>
                <span className="text-black">{formatRupiah(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm text-green-600 font-bold border-b-2 border-dashed border-zinc-300 pb-4 mb-4">
                <span className="uppercase">Promo</span>
                <span>- Rp 0</span>
              </div>
              <div className="flex justify-between items-end pt-2">
                <span className="font-black uppercase text-xs">Total Bayar</span>
                <span className="text-3xl font-black text-green-600 tracking-tighter">{formatRupiah(totalPrice)}</span>
              </div>
            </div>

            <div className="p-6 border-t-4 border-black bg-white">
              <button 
                onClick={handleBooking}
                disabled={selectedSeats.length === 0}
                className="w-full py-4 bg-black text-white font-black uppercase italic rounded-xl hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                LANJUT PEMBAYARAN
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}