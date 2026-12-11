"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TripResponse } from '@/features/customer/types';
import { customerApi } from '@/features/customer/services/customerApi';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { 
  Loader2, Ticket, CheckCircle2, AlertCircle, 
  User, Mail, Phone, ArrowDown, ChevronLeft, MapPin, MapPinned, Navigation, X
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';
import { notify } from '@/lib/notify';

// --- KOMPONEN MODAL PEMILIH LOKASI ---
function LocationPickerModal({ 
  isOpen, onClose, onSave, title 
}: { 
  isOpen: boolean; onClose: () => void; onSave: (locationStr: string) => void; title: string 
}) {
  const [provinces, setProvinces] = useState<any[]>([]);
  const [regencies, setRegencies] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [villages, setVillages] = useState<any[]>([]);

  const [selProv, setSelProv] = useState<{id: string, name: string} | null>(null);
  const [selReg, setSelReg] = useState<{id: string, name: string} | null>(null);
  const [selDist, setSelDist] = useState<{id: string, name: string} | null>(null);
  const [selVill, setSelVill] = useState<{id: string, name: string} | null>(null);
  const [detailText, setDetailText] = useState('');

  const [loadingObj, setLoadingObj] = useState({ prov: false, reg: false, dist: false, vill: false });

  // Ambil Data Provinsi saat modal dibuka
  useEffect(() => {
    if (!isOpen) return;
    setLoadingObj(p => ({ ...p, prov: true }));
    fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json')
      .then(res => res.json())
      .then(data => setProvinces(data))
      .catch(() => notify('Gagal memuat provinsi', 'error'))
      .finally(() => setLoadingObj(p => ({ ...p, prov: false })));
  }, [isOpen]);

  // Ambil Data Kabupaten saat Provinsi dipilih
  useEffect(() => {
    setRegencies([]); setDistricts([]); setVillages([]);
    setSelReg(null); setSelDist(null); setSelVill(null);
    if (!selProv) return;
    setLoadingObj(p => ({ ...p, reg: true }));
    fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${selProv.id}.json`)
      .then(res => res.json())
      .then(data => setRegencies(data))
      .finally(() => setLoadingObj(p => ({ ...p, reg: false })));
  }, [selProv]);

  // Ambil Data Kecamatan saat Kabupaten dipilih
  useEffect(() => {
    setDistricts([]); setVillages([]);
    setSelDist(null); setSelVill(null);
    if (!selReg) return;
    setLoadingObj(p => ({ ...p, dist: true }));
    fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${selReg.id}.json`)
      .then(res => res.json())
      .then(data => setDistricts(data))
      .finally(() => setLoadingObj(p => ({ ...p, dist: false })));
  }, [selReg]);

  // Ambil Data Kelurahan saat Kecamatan dipilih
  useEffect(() => {
    setVillages([]);
    setSelVill(null);
    if (!selDist) return;
    setLoadingObj(p => ({ ...p, vill: true }));
    fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${selDist.id}.json`)
      .then(res => res.json())
      .then(data => setVillages(data))
      .finally(() => setLoadingObj(p => ({ ...p, vill: false })));
  }, [selDist]);

  const handleSave = () => {
    if (!selProv || !selReg || !selDist || !selVill || !detailText) {
      notify("Harap lengkapi semua tingkat wilayah dan detail lokasi!", 'error');
      return;
    }
    // PARSING MENJADI 1 STRING GABUNGAN
    const combinedString = `${detailText}, Kel. ${selVill.name}, Kec. ${selDist.name}, ${selReg.name}, ${selProv.name}`;
    onSave(combinedString);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-300 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white border-4 border-black rounded-4xl w-full max-w-lg shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]">
        <div className="p-6 border-b-4 border-black flex justify-between items-center bg-yellow-400 rounded-t-3xl">
          <h3 className="font-black uppercase italic flex items-center gap-2 text-xl"><MapPin /> {title}</h3>
          <button onClick={onClose} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all border-2 border-transparent"><X size={18}/></button>
        </div>
        
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-4 flex-1">
          {/* Provinsi */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-500">Provinsi {loadingObj.prov && <Loader2 size={10} className="inline animate-spin"/>}</label>
            <select className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none bg-zinc-50 focus:bg-white" 
              onChange={e => { const f = provinces.find(x => x.id === e.target.value); setSelProv(f || null); }} value={selProv?.id || ''}>
              <option value="">-- Pilih Provinsi --</option>
              {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          {/* Kabupaten / Kota */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-500">Kabupaten/Kota {loadingObj.reg && <Loader2 size={10} className="inline animate-spin"/>}</label>
            <select disabled={!selProv} className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none bg-zinc-50 focus:bg-white disabled:opacity-50" 
              onChange={e => { const f = regencies.find(x => x.id === e.target.value); setSelReg(f || null); }} value={selReg?.id || ''}>
              <option value="">-- Pilih Kab/Kota --</option>
              {regencies.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          {/* Kecamatan */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-500">Kecamatan {loadingObj.dist && <Loader2 size={10} className="inline animate-spin"/>}</label>
            <select disabled={!selReg} className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none bg-zinc-50 focus:bg-white disabled:opacity-50" 
              onChange={e => { const f = districts.find(x => x.id === e.target.value); setSelDist(f || null); }} value={selDist?.id || ''}>
              <option value="">-- Pilih Kecamatan --</option>
              {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          {/* Desa / Kelurahan */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-500">Desa/Kelurahan {loadingObj.vill && <Loader2 size={10} className="inline animate-spin"/>}</label>
            <select disabled={!selDist} className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none bg-zinc-50 focus:bg-white disabled:opacity-50" 
              onChange={e => { const f = villages.find(x => x.id === e.target.value); setSelVill(f || null); }} value={selVill?.id || ''}>
              <option value="">-- Pilih Desa/Kelurahan --</option>
              {villages.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          {/* Detail Jalan/Landmark */}
          <div className="space-y-1 pt-2">
            <label className="text-[10px] font-black uppercase text-zinc-500">Detail Rumah / Kantor / Patokan</label>
            <textarea rows={3} placeholder="Contoh: Jl. Merdeka No.10, Pagar Hitam, Depan Indomaret" 
              className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none bg-zinc-50 focus:bg-white resize-none"
              value={detailText} onChange={e => setDetailText(e.target.value)}></textarea>
          </div>
        </div>

        <div className="p-6 border-t-4 border-black bg-zinc-50 rounded-b-3xl">
          <button onClick={handleSave} className="w-full bg-black text-white py-4 rounded-xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 active:shadow-none">
            Simpan Lokasi Ini
          </button>
        </div>
      </div>
    </div>
  );
}
// --- AKHIR KOMPONEN MODAL ---


export default function BookingPage({ params }: { params: { tripId: string } }) {
  const router = useRouter();
  const { user } = useAuthStore();
  const [trip, setTrip] = useState<TripResponse | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  
  // STATE PROMO & HARGA
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<any>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Ditambahkan pickupPoint dan dropoffPoint di tipe data state
  const [passengers, setPassengers] = useState<{ name: string; age: number | string; seatNumber: string; pickupPoint?: string; dropoffPoint?: string }[]>([]);
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ isOpen: false, title: '', message: '', type: 'info' });

  // State Kontrol Modal Lokasi
  const [locModal, setLocModal] = useState<{isOpen: boolean, pIndex: number, type: 'Jemput' | 'Turun'}>({ isOpen: false, pIndex: 0, type: 'Jemput' });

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
          filtered.push({ name: '', age: '', seatNumber: seat });
        }
      });
      return filtered;
    });
  }, [selectedSeats]);

  const handleCheckPromo = async () => {
    if (!promoCode || !trip) return;
    setIsVerifying(true);
    setPromoError(null);
    try {
      const publicPromos = await customerApi.getPublicPromos();
      const found = publicPromos.find((p: any) => p.code === promoCode.toUpperCase());

      if (!found) throw new Error("Kode promo tidak ditemukan.");

      const promoPoId = found.poBus?.id || found.poBusId;
      if (promoPoId !== trip.poBus.id) {
        const cleanPoName = found.poBus?.name?.replace(/^PO\s+/i, '') || 'PO Lain';
        throw new Error(`Promo ini hanya berlaku untuk armada ${cleanPoName}`);
      }

      setAppliedPromo(found);
      setPromoError(null);
    } catch (err: any) {
      setAppliedPromo(null);
      setPromoError(err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  const toggleSeat = (seatLabel: string) => {
    if (trip?.bookedSeats.includes(seatLabel)) return;
    setSelectedSeats(prev => prev.includes(seatLabel) ? prev.filter(s => s !== seatLabel) : [...prev, seatLabel]);
  };

  const formatRupiah = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);

  const baseTotal = selectedSeats.length * (trip?.basePrice || 0);
  const discountAmount = appliedPromo ? (baseTotal * appliedPromo.discountPercentage / 100) : 0;
  const finalTotal = baseTotal - discountAmount;

  const handleBooking = async () => {
    if (selectedSeats.length === 0) return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Pilih minimal 1 kursi.', type: 'error' });
    if (passengers.find(p => !p.name || !p.age) || !contactEmail || !contactPhone) return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Harap lengkapi semua data penumpang dan kontak.', type: 'error' });

    try {
      const payload = { 
        tripId: trip?.id, contactEmail, contactPhone,
        promoCode: appliedPromo ? appliedPromo.code : undefined,
        passengers: passengers.map(p => ({ ...p, age: Number(p.age) })) 
      };
      const response = await customerApi.createBooking(payload);
      if (response?.redirect_url) window.location.href = response.redirect_url;
      else router.push('/history');
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: (err.response?.data?.message || err.message), type: 'error' });
    }
  };

  if (!trip) return null;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-black pb-20">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      {/* MODAL LOKASI DI-RENDER DI SINI */}
      <LocationPickerModal 
        isOpen={locModal.isOpen}
        title={`Set Titik ${locModal.type}`}
        onClose={() => setLocModal({ ...locModal, isOpen: false })}
        onSave={(locString) => {
           const newPassengers = [...passengers];
           if (locModal.type === 'Jemput') newPassengers[locModal.pIndex].pickupPoint = locString;
           else newPassengers[locModal.pIndex].dropoffPoint = locString;
           setPassengers(newPassengers);
           setLocModal({ ...locModal, isOpen: false });
        }}
      />

      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
           <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
             <ChevronLeft size={24}/>
           </button>
           <h1 className="text-xl md:text-2xl font-black tracking-tighter italic uppercase">LaloBus</h1>
        </div>
        <div className="flex gap-2">
          <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">1</div>
          <div className="w-8 h-8 border-2 border-black bg-yellow-400 rounded-full flex items-center justify-center font-bold text-xs">2</div>
          <div className="w-8 h-8 border-2 border-zinc-300 text-zinc-400 rounded-full flex items-center justify-center font-bold text-xs">3</div>
        </div>
      </nav>

      <div className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full flex flex-col lg:flex-row gap-10">
        <div className="flex-1 space-y-8">
          
          {/* SEKSI 1: PILIH KURSI */}
          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-2xl font-black uppercase italic mb-6 border-b-4 border-black pb-2 inline-block">1. Pilih Kursi</h2>
            <div className="flex flex-col md:flex-row gap-10 items-center md:items-start">
               <div className="p-6 bg-zinc-100 border-4 border-black rounded-3xl shadow-inner">
                  <div className="h-8 bg-zinc-300 flex items-center justify-center rounded-lg mb-6 text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">Kabin Depan</div>
                  {trip.bus.seatLayout?.grid && (
                    <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${trip.bus.seatLayout.cols}, minmax(0, 1fr))` }}>
                      {trip.bus.seatLayout.grid.map((row: any[], rIdx: number) => row.map((cell: any, cIdx: number) => (
                        cell.type === 'seat' ? (
                          <button key={`${rIdx}-${cIdx}`} onClick={() => toggleSeat(cell.label)} disabled={trip.bookedSeats.includes(cell.label)}
                            className={`w-12 h-12 border-2 rounded-xl font-black text-xs transition-all ${
                              trip.bookedSeats.includes(cell.label) ? 'bg-zinc-300 border-zinc-400 text-zinc-500 cursor-not-allowed' : 
                              selectedSeats.includes(cell.label) ? 'bg-green-400 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] -translate-y-1' : 
                              'bg-white border-black hover:bg-yellow-100 hover:-translate-y-0.5 shadow-sm'
                            }`}
                          >{cell.label}</button>
                        ) : <div key={`${rIdx}-${cIdx}`} className="w-12 h-12"></div>
                      )))}
                    </div>
                  )}
               </div>
               
               <div className="flex-1 w-full space-y-4">
                  <div className="bg-zinc-900 text-white p-8 rounded-4xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <p className="text-xs font-black uppercase text-zinc-500 tracking-widest mb-1">Kursi Terpilih ({selectedSeats.length})</p>
                    <p className="text-5xl font-black text-yellow-400 italic tracking-tighter">
                      {selectedSeats.length > 0 && (
                        <div className="flex flex-col items-center justify-center mt-10 animate-bounce text-zinc-400">
                          <p className="text-[10px] font-black uppercase tracking-widest mb-2">Lengkapi Data di Bawah</p>
                          <ArrowDown size={32} />
                        </div>
                      )}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-[10px] font-black uppercase">
                    <div className="flex items-center gap-2 p-3 bg-white border-2 border-black rounded-xl"><div className="w-4 h-4 bg-white border-2 border-black"></div> Tersedia</div>
                    <div className="flex items-center gap-2 p-3 bg-zinc-200 border-2 border-zinc-300 text-zinc-400 rounded-xl"><div className="w-4 h-4 bg-zinc-300 border-2 border-zinc-400"></div> Terisi</div>
                  </div>
               </div>
            </div>
          </div>

          {/* SEKSI 2: DATA KONTAK & PENUMPANG */}
          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-8">
            <h2 className="text-2xl font-black uppercase italic border-b-4 border-black pb-2 inline-block">2. Informasi Pemesan</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2"><Mail size={12}/> Email Konfirmasi</label>
                <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} className="w-full border-4 border-black rounded-2xl p-4 font-bold outline-none focus:bg-yellow-50 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]" placeholder="email@anda.com" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2"><Phone size={12}/> No. WhatsApp (Aktif)</label>
                <input type="text" value={contactPhone} onChange={e => setContactPhone(e.target.value)} className="w-full border-4 border-black rounded-2xl p-4 font-bold outline-none focus:bg-yellow-50 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]" placeholder="0812xxxx" />
              </div>
            </div>

            <div className="pt-4 space-y-6">
              <h3 className="font-black uppercase text-sm tracking-widest flex items-center gap-2">
                <User size={18} className="text-blue-600"/> Detail Penumpang per Kursi
              </h3>
              
              {passengers.length === 0 ? (
                <div className="p-10 border-4 border-dashed border-zinc-200 rounded-3xl text-center text-zinc-400 font-bold italic">
                  Pilih kursi terlebih dahulu untuk mengisi nama penumpang.
                </div>
              ) : (
                <div className="space-y-4">
                  {passengers.map((p, i) => (
                    <div key={p.seatNumber} className="flex flex-col gap-4 bg-zinc-50 p-6 border-4 border-black rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      <div className="flex items-center gap-4 border-b-2 border-black/5 pb-4">
                        <div className="w-12 h-12 bg-yellow-400 border-4 border-black rounded-2xl flex items-center justify-center font-black text-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          {p.seatNumber}
                        </div>
                        <div className="flex-1 flex gap-4">
                          <div className="flex-1">
                            <p className="text-[10px] font-black uppercase text-zinc-400">Nama Penumpang</p>
                            <input type="text" placeholder="Sesuai KTP" className="w-full bg-transparent font-black text-lg outline-none placeholder:text-zinc-300" 
                              value={p.name} onChange={e => { const n = [...passengers]; n[i].name = e.target.value; setPassengers(n); }} />
                          </div>
                          <div className="w-20 border-l-2 border-black/10 pl-4">
                             <p className="text-[10px] font-black uppercase text-zinc-400">Umur</p>
                             <input type="number" placeholder="Thn" className="w-full bg-transparent font-black text-lg outline-none placeholder:text-zinc-300" 
                              value={p.age} onChange={e => { const n = [...passengers]; n[i].age = e.target.value; setPassengers(n); }} />
                          </div>
                        </div>
                      </div>

                      {/* ✅ TOMBOL LOKASI JEMPUT & TURUN ✅ */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <label className="text-[9px] font-black uppercase text-zinc-500 flex items-center gap-1"><MapPinned size={12}/> Titik Jemput (Opsional)</label>
                           {p.pickupPoint ? (
                             <div className="flex justify-between items-center bg-blue-50 border-2 border-blue-300 p-3 rounded-xl group cursor-pointer" onClick={() => setLocModal({isOpen: true, pIndex: i, type: 'Jemput'})}>
                               <p className="text-xs font-bold text-blue-800 line-clamp-2 leading-tight">{p.pickupPoint}</p>
                             </div>
                           ) : (
                             <button onClick={() => setLocModal({isOpen: true, pIndex: i, type: 'Jemput'})} className="w-full p-3 border-2 border-dashed border-zinc-300 rounded-xl text-xs font-bold text-zinc-400 hover:border-black hover:text-black transition-colors text-left flex justify-between items-center">
                               Pilih Lokasi Jemput Spesifik... <ChevronLeft size={14} className="rotate-180"/>
                             </button>
                           )}
                        </div>
                        
                        <div className="space-y-2">
                           <label className="text-[9px] font-black uppercase text-zinc-500 flex items-center gap-1"><Navigation size={12}/> Titik Turun (Opsional)</label>
                           {p.dropoffPoint ? (
                             <div className="flex justify-between items-center bg-red-50 border-2 border-red-300 p-3 rounded-xl group cursor-pointer" onClick={() => setLocModal({isOpen: true, pIndex: i, type: 'Turun'})}>
                               <p className="text-xs font-bold text-red-800 line-clamp-2 leading-tight">{p.dropoffPoint}</p>
                             </div>
                           ) : (
                             <button onClick={() => setLocModal({isOpen: true, pIndex: i, type: 'Turun'})} className="w-full p-3 border-2 border-dashed border-zinc-300 rounded-xl text-xs font-bold text-zinc-400 hover:border-black hover:text-black transition-colors text-left flex justify-between items-center">
                               Pilih Lokasi Turun Spesifik... <ChevronLeft size={14} className="rotate-180"/>
                             </button>
                           )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: HARGA & PROMO */}
        <div className="w-full lg:w-96 space-y-6">
          <div className="bg-white border-4 border-black rounded-[40px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden sticky top-28">
            <div className="p-8 bg-yellow-400 border-b-4 border-black">
              <h3 className="font-black text-3xl uppercase italic tracking-tighter leading-none mb-4">Total Bayar</h3>
              <div className="bg-black text-white p-4 rounded-2xl border-2 border-white/20">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Armada PO</p>
                <p className="font-black text-lg uppercase italic">{trip.poBus.name}</p>
              </div>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between font-bold text-sm uppercase tracking-tight text-zinc-500">
                  <span>Tiket ({selectedSeats.length}x)</span>
                  <span className="text-black">{formatRupiah(baseTotal)}</span>
                </div>

                <div className="p-4 bg-zinc-100 border-2 border-black rounded-2xl space-y-3">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 block">
                    Promo {trip.poBus.name.split(' ')[1] || trip.poBus.name}
                  </label>
                  
                  <div className="flex items-stretch gap-2"> 
                    <input type="text" value={promoCode} 
                      onChange={e => { setPromoCode(e.target.value.toUpperCase()); setAppliedPromo(null); setPromoError(null); }}
                      className="flex-1 min-w-0 p-2.5 border-2 border-black rounded-xl font-black text-sm uppercase outline-none focus:bg-white transition-colors"
                      placeholder="KODE"
                    />
                    <button type="button" onClick={handleCheckPromo} disabled={isVerifying || !promoCode}
                      className="shrink-0 bg-black text-white px-4 border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-yellow-400 hover:text-black transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none disabled:opacity-30"
                    >
                      {isVerifying ? <Loader2 className="animate-spin" size={14}/> : 'CEK'}
                    </button>
                  </div>

                  {appliedPromo && (
                    <div className="flex items-center gap-1.5 text-green-600 animate-in fade-in slide-in-from-left-2">
                      <CheckCircle2 size={14}/>
                      <p className="text-[10px] font-black uppercase">Berhasil Dipasang!</p>
                    </div>
                  )}
                  {promoError && (
                    <div className="flex items-start gap-1.5 text-red-600 animate-in fade-in slide-in-from-left-2">
                      <AlertCircle size={14} className="shrink-0 mt-0.5"/>
                      <p className="text-[10px] font-bold leading-tight uppercase">{promoError}</p>
                    </div>
                  )}
                </div>

                {appliedPromo && (
                  <div className="flex justify-between font-black text-sm text-green-600 italic pt-2 border-t-2 border-dashed border-zinc-200">
                    <span>DISKON PROMO</span>
                    <span>-{formatRupiah(discountAmount)}</span>
                  </div>
                )}
              </div>

              <div className="pt-6 border-t-4 border-black flex justify-between items-end">
                <span className="font-black uppercase text-xs">Final Tagihan</span>
                <span className="text-4xl font-black text-green-600 tracking-tighter drop-shadow-sm">{formatRupiah(finalTotal)}</span>
              </div>

              <button 
                onClick={handleBooking} 
                disabled={selectedSeats.length === 0} 
                className="w-full py-5 bg-black text-white font-black uppercase italic rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-[8px_8px_0px_0px_rgba(250,204,21,1)] active:translate-y-1 active:shadow-none disabled:opacity-30 disabled:cursor-not-allowed text-lg"
              >
                BAYAR SEKARANG
              </button>
              <p className="text-[10px] text-center font-bold text-zinc-400 uppercase tracking-widest leading-relaxed">
                Aman & Terenkripsi oleh <br/> <span className="text-blue-500 italic">Midtrans Payment Gateway</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}