"use client";
import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { customerApi } from '@/features/customer/services/customerApi';
import { TripResponse } from '@/features/customer/types';
import Link from 'next/link';
import { 
  X, Bus as BusIcon, ChevronRight, Loader2, Star, ChevronLeft, 
  Filter, MapPin, MessageSquare, MapPinned, Navigation, Building, CalendarClock 
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [trips, setTrips] = useState<TripResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilters, setTimeFilters] = useState<string[]>([]);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  
  const [selectedTripDetail, setSelectedTripDetail] = useState<TripResponse | null>(null);
  const [terminalInfo, setTerminalInfo] = useState<any | null>(null);
  const [reviewModal, setReviewModal] = useState<{isOpen: boolean, poName: string, reviews: any[], loading: boolean}>({
    isOpen: false, poName: '', reviews: [], loading: false
  });
  const [poStats, setPoStats] = useState<Record<string, { avg: string, count: number }>>({});

  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ 
    isOpen: false, title: '', message: '', type: 'info' 
  });

  const originCity = searchParams.get('origin');
  const destinationCity = searchParams.get('destination');
  const date = searchParams.get('date');
  const pax = parseInt(searchParams.get('pax') || '1');

  useEffect(() => {
    if (originCity && destinationCity && date) {
      customerApi.searchTrips({ originCity, destinationCity, departureDate: date })
        .then(setTrips)
        .catch(() => setAlertConfig({ isOpen: true, title: 'Pencarian Gagal', message: 'Gagal mencari tiket. Silakan coba lagi.', type: 'error' }))
        .finally(() => setLoading(false));
    } else {
      router.push('/');
    }
  }, [originCity, destinationCity, date, router]);

  useEffect(() => {
    const fetchPoStats = async () => {
      const uniquePoIds = Array.from(new Set(trips.map(t => t.poBus.id)));
      uniquePoIds.forEach(async (poId) => {
        try {
          const reviews = await customerApi.getReviews(poId);
          if (reviews && reviews.length > 0) {
            const totalRating = reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
            const avg = (totalRating / reviews.length).toFixed(1);
            setPoStats(prev => ({ ...prev, [poId]: { avg, count: reviews.length } }));
          }
        } catch (error) { console.error(error); }
      });
    };
    if (trips.length > 0) fetchPoStats();
  }, [trips]);

  const filteredTrips = useMemo(() => {
    return trips.filter(trip => {
      const availableSeats = trip.bus.capacity - (trip.bookedSeats?.length || 0);
      if (availableSeats < pax) return false;
      if (timeFilters.length > 0) {
        const hour = new Date(trip.departureTime).getHours();
        let category = hour < 12 ? 'Pagi' : hour < 18 ? 'Siang' : 'Malam';
        if (!timeFilters.includes(category)) return false;
      }
      return true;
    });
  }, [trips, timeFilters, pax]);

  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const formatRupiah = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  const formatDateFull = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const handleOpenReviews = async (e: React.MouseEvent, poBusId: string, poName: string) => {
    e.stopPropagation(); 
    setReviewModal({ isOpen: true, poName, reviews: [], loading: true });
    try {
      const data = await customerApi.getReviews(poBusId);
      setReviewModal({ isOpen: true, poName, reviews: data, loading: false });
    } catch (err) {
      setReviewModal(prev => ({ ...prev, loading: false }));
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal memuat ulasan.', type: 'error' });
    }
  };

  const handleOpenTerminalDetail = (e: React.MouseEvent, terminal: any) => {
    e.stopPropagation();
    setTerminalInfo(terminal);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-black overflow-x-hidden">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      {/* --- MODAL DETAIL TERMINAL BARU --- */}
      {terminalInfo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-200 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-md overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-200">
            <header className="bg-yellow-400 text-black p-6 border-b-4 border-black flex justify-between items-center">
               <h3 className="font-black uppercase italic flex items-center gap-2"><MapPin size={20}/> Lokasi Terminal</h3>
               <button onClick={() => setTerminalInfo(null)} className="bg-black text-white p-2 rounded-full border-2 border-transparent hover:rotate-90 transition-all"><X size={18}/></button>
            </header>
            <div className="p-8 space-y-6">
               <div>
                  <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Nama Terminal</p>
                  <p className="text-2xl font-black uppercase italic leading-tight">{terminalInfo.name}</p>
               </div>
               <div className="flex gap-3 items-start bg-zinc-100 p-4 rounded-2xl border-2 border-black">
                  <Navigation size={20} className="text-blue-600 shrink-0 mt-1"/>
                  <div>
                    <p className="text-[10px] font-black uppercase text-zinc-500">Alamat Lengkap</p>
                    <p className="text-xs font-bold leading-relaxed uppercase">{terminalInfo.address || "Alamat detail belum dilengkapi oleh Admin."}</p>
                  </div>
               </div>
               <div className="flex items-center gap-2 border-t-2 border-dashed border-zinc-200 pt-4">
                  <Building size={16} className="text-zinc-400"/>
                  <p className="text-[10px] font-black uppercase text-zinc-500">{terminalInfo.cityName}</p>
               </div>
            </div>
            <footer className="p-6 bg-zinc-50 border-t-4 border-black flex justify-end">
               <button onClick={() => setTerminalInfo(null)} className="bg-black text-white px-8 py-3 rounded-xl font-black uppercase text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">Tutup Detail</button>
            </footer>
          </div>
        </div>
      )}

      {/* --- MODAL DETAIL BUS & PERJALANAN --- */}
      {selectedTripDetail && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-150 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-2xl overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-200">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic flex items-center gap-2"><BusIcon size={20}/> Detail Perjalanan & Armada</h3>
              <button onClick={() => setSelectedTripDetail(null)} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all border-2 border-white shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"><X size={20}/></button>
            </header>
            <div className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              
              {/* Rute & Jadwal Baru Ditambahkan */}
              <div className="bg-zinc-100 border-2 border-black rounded-3xl p-5 md:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="flex-1 text-center md:text-left">
                  <p className="text-[10px] font-black uppercase text-zinc-500 mb-1">Berangkat</p>
                  <p className="text-2xl font-black italic text-black">{formatTime(selectedTripDetail.departureTime)}</p>
                  <p className="text-xs font-bold text-zinc-600 uppercase">{selectedTripDetail.originTerminal.name}</p>
                </div>
                <div className="flex flex-col items-center justify-center shrink-0">
                  <p className="text-[9px] font-black uppercase text-zinc-400 mb-1">{formatDateFull(selectedTripDetail.departureTime)}</p>
                  <div className="flex items-center gap-2 text-yellow-500">
                    <span className="w-8 h-1 bg-yellow-400 rounded"></span>
                    <BusIcon size={18}/>
                    <span className="w-8 h-1 bg-yellow-400 rounded"></span>
                  </div>
                </div>
                <div className="flex-1 text-center md:text-right">
                  <p className="text-[10px] font-black uppercase text-zinc-500 mb-1">Tiba (Est)</p>
                  <p className="text-2xl font-black italic text-black">{formatTime(selectedTripDetail.arrivalTime)}</p>
                  <p className="text-xs font-bold text-zinc-600 uppercase">{selectedTripDetail.destinationTerminal.name}</p>
                </div>
              </div>

              {/* Fasilitas & Gambar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedTripDetail.bus.images?.map((img: any) => (
                  <div key={img.id} className="aspect-video border-2 border-black rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <img src={img.url} alt="Bus" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <h4 className="text-2xl font-black uppercase italic tracking-tighter">{selectedTripDetail.poBus.name} - {selectedTripDetail.bus.busType.name}</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTripDetail.bus.facilities?.map((f: any) => (
                    <span key={f.id} className="px-3 py-1 bg-white border-2 border-black rounded-lg text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]">{f.name}</span>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => {
                  localStorage.setItem('selectedTrip', JSON.stringify(selectedTripDetail));
                  router.push(`/booking/${selectedTripDetail.id}`);
                }} 
                className="w-full bg-black text-white py-5 rounded-2xl font-black uppercase italic shadow-[8px_8px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all"
              >
                Lanjutkan Pilih Kursi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DAFTAR REVIEW DENGAN BALASAN ADMIN */}
      {reviewModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-200 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-2xl overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic flex items-center gap-2"><Star size={20} fill="currentColor"/> Ulasan Pelanggan</h3>
              <button onClick={() => setReviewModal({ ...reviewModal, isOpen: false })} className="bg-black text-white p-2 rounded-full border-2 border-black"><X size={20}/></button>
            </header>
            <div className="p-8 max-h-[60vh] overflow-y-auto space-y-6 custom-scrollbar">
              {reviewModal.loading ? <Loader2 className="animate-spin mx-auto"/> : reviewModal.reviews.map((r: any) => (
                <div key={r.id} className="space-y-4">
                  <div className="bg-white p-6 border-4 border-black rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex justify-between mb-2">
                      <p className="font-black uppercase text-sm">{r.user?.name}</p>
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < r.rating ? "currentColor" : "none"} />)}
                      </div>
                    </div>
                    <p className="text-sm font-bold text-zinc-600 italic">"{r.comment}"</p>
                    
                    {r.replyComment && (
                      <div className="mt-4 ml-6 p-4 bg-zinc-100 border-l-4 border-yellow-400 rounded-r-xl">
                        <p className="text-[10px] font-black uppercase text-zinc-500 mb-1 flex items-center gap-1">
                          <MessageSquare size={10} /> Balasan {reviewModal.poName}
                        </p>
                        <p className="text-sm font-bold text-zinc-800 italic">"{r.replyComment}"</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {reviewModal.reviews.length === 0 && !reviewModal.loading && (
                <div className="py-10 text-center font-black uppercase text-zinc-300 italic border-4 border-dashed border-zinc-100 rounded-3xl">Belum ada ulasan</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="min-h-20 bg-white border-b-4 border-black px-4 md:px-10 py-3 flex flex-col md:flex-row justify-between items-center sticky top-0 z-50 gap-2">
        <div className="flex items-center justify-between w-full md:w-auto">
          <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-black"><ChevronLeft size={20}/></button>
          <h1 className="text-xl font-black uppercase italic md:ml-4 tracking-tighter">LaloBus</h1>
          <div className="w-10 md:hidden"></div>
        </div>
        <div className="flex items-center justify-between gap-3 w-full md:w-auto md:flex-1">
          <div className="flex-1 md:text-right overflow-hidden px-2">
            <p className="font-black text-[10px] md:text-sm uppercase leading-tight truncate">
              {originCity} <span className="text-yellow-500">→</span> {destinationCity}
            </p>
            <p className="text-zinc-500 text-[8px] md:text-[10px] font-black uppercase italic">{date} • {pax} Pax</p>
          </div>
          <Link href="/" className="px-3 py-1.5 md:px-6 md:py-2.5 bg-white border-2 border-black rounded-lg font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 shrink-0">Ubah</Link>
        </div>
      </nav>

      <div className="flex flex-1 relative">
        <aside className="w-64 bg-white border-r-4 border-black p-6 hidden md:flex flex-col gap-6">
          <h3 className="font-black uppercase italic text-sm">Filter Waktu</h3>
          <div className="space-y-3">
            {['Pagi', 'Siang', 'Malam'].map(cat => (
              <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" checked={timeFilters.includes(cat)} onChange={() => setTimeFilters(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])} className="w-5 h-5 border-2 border-black rounded-md accent-black" />
                <span className="text-xs font-black uppercase group-hover:text-yellow-600 transition-colors">{cat}</span>
              </label>
            ))}
          </div>
        </aside>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-zinc-50">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg md:text-xl font-black italic uppercase border-l-8 border-yellow-400 pl-4">Ditemukan {filteredTrips.length} Perjalanan</h2>
            <button onClick={() => setShowMobileFilter(true)} className="md:hidden flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase shadow-[4px_4px_0px_0px_rgba(250,204,21,1)]"><Filter size={14}/> Filter</button>
          </div>

          <div className="space-y-6 max-w-5xl mx-auto pb-10">
            {loading ? (
              <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto mb-4 text-yellow-400" size={40} /></div>
            ) : filteredTrips.map(trip => {
              const poRating = poStats[trip.poBus.id]?.avg || 'Baru';
              const poReviewCount = poStats[trip.poBus.id]?.count || 0;
              return (
                <div key={trip.id} onClick={() => setSelectedTripDetail(trip)} 
                  className="bg-white border-4 border-black border-l-10 md:border-l-16 rounded-3xl p-4 md:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5 hover:bg-yellow-50 transition-all cursor-pointer shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:scale-[0.98]"
                >
                  <div className="flex gap-3 md:gap-4 items-center w-full lg:w-auto overflow-hidden">
                    <div className="w-12 h-12 md:w-20 md:h-20 bg-white border-2 md:border-4 border-black rounded-full flex items-center justify-center overflow-hidden shrink-0">
                      {trip.poBus.logoUrl ? <img src={trip.poBus.logoUrl} className="w-full h-full object-cover" alt="Logo" /> : <span className="font-black text-xl">P</span>}
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="text-base md:text-2xl font-black uppercase italic leading-tight truncate">{trip.poBus.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                         <div className="bg-yellow-400 border-2 border-black px-2 py-0.5 rounded-md text-[8px] md:text-[10px] font-black flex items-center gap-1"><Star size={10} fill="black"/>{poRating}</div>
                         <button onClick={(e) => handleOpenReviews(e, trip.poBus.id, trip.poBus.name)} className="text-[8px] md:text-[10px] font-bold text-zinc-400 uppercase hover:underline">({poReviewCount} Ulasan)</button>
                      </div>
                    </div>
                  </div>

                  {/* KOTAK INFORMASI KEBERANGKATAN DAN KEDATANGAN YANG DI RAPIKAN */}
                  <div className="flex items-stretch w-full lg:w-auto bg-zinc-950 text-white rounded-3xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] overflow-hidden h-full">
                    
                    {/* Keberangkatan */}
                    <div className="flex-1 p-3 md:p-4 text-center border-r-2 border-white/10 flex flex-col justify-center min-w-15">
                      <p className="text-lg md:text-2xl font-black italic tracking-tighter leading-none mb-1">{formatTime(trip.departureTime)}</p>
                      <p className="text-[9px] md:text-[10px] font-black uppercase text-yellow-400 leading-none mb-2">{trip.originTerminal.cityName}</p>
                      <div className="min-h-[2.5rem] flex items-center justify-center">
                        <button 
                          onClick={(e) => handleOpenTerminalDetail(e, trip.originTerminal)}
                          className="text-[7px] md:text-[8px] font-bold text-zinc-300 uppercase hover:text-white flex items-center justify-center text-center gap-1 transition-colors bg-white/10 px-2 py-1.5 rounded-xl border border-white/20 leading-tight h-full w-full"
                        >
                          <MapPinned size={10} className="shrink-0"/> 
                          <span className="line-clamp-2">{trip.originTerminal.name}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center px-1 bg-yellow-400 text-black shrink-0">
                       <ChevronRight size={20} strokeWidth={4} />
                    </div>

                    {/* Kedatangan */}
                    <div className="flex-1 p-3 md:p-4 text-center flex flex-col justify-center min-w-15">
                      <p className="text-lg md:text-2xl font-black italic tracking-tighter leading-none mb-1">{formatTime(trip.arrivalTime)}</p>
                      <p className="text-[9px] md:text-[10px] font-black uppercase text-yellow-400 leading-none mb-2">{trip.destinationTerminal.cityName}</p>
                      <div className="min-h-[2.5rem] flex items-center justify-center">
                        <button 
                          onClick={(e) => handleOpenTerminalDetail(e, trip.destinationTerminal)}
                          className="text-[7px] md:text-[8px] font-bold text-zinc-300 uppercase hover:text-white flex items-center justify-center text-center gap-1 transition-colors bg-white/10 px-2 py-1.5 rounded-xl border border-white/20 leading-tight h-full w-full"
                        >
                          <MapPinned size={10} className="shrink-0"/> 
                          <span className="line-clamp-2">{trip.destinationTerminal.name}</span>
                        </button>
                      </div>
                    </div>

                  </div>

                  <div className="w-full lg:w-auto text-right md:border-l-2 md:border-dashed md:border-zinc-200 md:pl-8">
                     <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Per Kursi</p>
                     <p className="text-xl md:text-4xl font-black text-green-600 tracking-tighter leading-none">{formatRupiah(trip.basePrice)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {showMobileFilter && (
          <div className="fixed inset-0 z-100 md:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileFilter(false)}></div>
            <div className="absolute bottom-0 w-full bg-white border-t-4 border-black rounded-t-[40px] p-8 animate-in slide-in-from-bottom duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black uppercase italic text-xl">Filter Waktu</h3>
                <button onClick={() => setShowMobileFilter(false)} className="p-2 bg-zinc-100 rounded-full border-2 border-black"><X size={20}/></button>
              </div>
              <div className="space-y-4">
                {['Pagi', 'Siang', 'Malam'].map(cat => (
                  <label key={cat} className="flex items-center justify-between p-5 bg-zinc-50 border-2 border-black rounded-2xl">
                    <span className="font-black uppercase text-sm">{cat}</span>
                    <input type="checkbox" checked={timeFilters.includes(cat)} onChange={() => setTimeFilters(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])} className="w-6 h-6 border-2 border-black rounded-md accent-black" />
                  </label>
                ))}
              </div>
              <button onClick={() => setShowMobileFilter(false)} className="w-full mt-8 bg-black text-white py-5 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(250,204,21,1)]">Terapkan</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-yellow-500" size={48} />
        <p className="ml-4 font-black uppercase italic animate-pulse text-sm">Menyiapkan Tiket...</p>
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}