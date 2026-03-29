"use client";
import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { customerApi } from '@/features/customer/services/customerApi';
import { TripResponse } from '@/features/customer/types';
import Link from 'next/link';
import { X, Bus as BusIcon, ChevronRight, Loader2, Star, ChevronLeft } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

// --- 1. KOMPONEN LOGIKA UTAMA ---
function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [trips, setTrips] = useState<TripResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilters, setTimeFilters] = useState<string[]>([]);
  
  const [selectedTripDetail, setSelectedTripDetail] = useState<TripResponse | null>(null);
  const [reviewModal, setReviewModal] = useState<{isOpen: boolean, poName: string, reviews: any[], loading: boolean}>({
    isOpen: false, poName: '', reviews: [], loading: false
  });
  const [poStats, setPoStats] = useState<Record<string, { avg: string, count: number }>>({});

  // STATE UNTUK ALERT CUSTOM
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
  const formatRupiah = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  const handleOpenReviews = async (e: React.MouseEvent, poBusId: string, poName: string) => {
    e.stopPropagation(); 
    setReviewModal({ isOpen: true, poName, reviews: [], loading: true });
    try {
      const data = await customerApi.getReviews(poBusId);
      setReviewModal({ isOpen: true, poName, reviews: data, loading: false });
    } catch (err) {
      setReviewModal(prev => ({ ...prev, loading: false }));
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal memuat ulasan pelanggan.', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-black">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      {/* MODAL DAFTAR REVIEW */}
      {reviewModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-200 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-200">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic flex items-center gap-2">
                <Star size={20} fill="currentColor"/> Ulasan Pelanggan: {reviewModal.poName}
              </h3>
              <button onClick={() => setReviewModal({ ...reviewModal, isOpen: false })} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all border-2 border-white shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]">
                <X size={20}/>
              </button>
            </header>
            <div className="p-8 max-h-[60vh] overflow-y-auto bg-zinc-50 space-y-4 custom-scrollbar">
              {reviewModal.loading ? (
                <div className="py-10 text-center flex flex-col items-center">
                   <Loader2 className="animate-spin text-black mb-2" size={32} />
                   <p className="font-black uppercase text-xs text-zinc-400 tracking-widest">Memuat Ulasan...</p>
                </div>
              ) : reviewModal.reviews.length === 0 ? (
                <div className="py-10 text-center">
                   <p className="font-black uppercase text-zinc-400 italic">Belum ada ulasan untuk PO ini.</p>
                </div>
              ) : (
                reviewModal.reviews.map((review: any) => (
                  <div key={review.id} className="bg-white p-6 border-4 border-black rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex justify-between items-start mb-4 border-b-2 border-zinc-100 pb-4">
                      <div>
                        <p className="font-black uppercase text-sm">{review.user?.name || 'Pelanggan'}</p>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{new Date(review.createdAt).toLocaleDateString('id-ID')}</p>
                      </div>
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={16} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "text-yellow-400" : "text-zinc-300"} />
                        ))}
                      </div>
                    </div>
                    <p className="font-bold text-sm text-zinc-700 leading-relaxed">
                      {review.comment || <span className="italic text-zinc-400">Tidak ada komentar tambahan.</span>}
                    </p>
                    {review.replyComment && (
                      <div className="mt-4 p-4 bg-yellow-50 border-2 border-black rounded-xl">
                        <p className="text-[10px] font-black uppercase text-yellow-800 mb-1 tracking-widest">Balasan dari {reviewModal.poName}:</p>
                        <p className="font-bold text-sm text-black">{review.replyComment}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DETAIL BUS */}
      {selectedTripDetail && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-100 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-200">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic flex items-center gap-2"><BusIcon size={20}/> Detail Armada</h3>
              <button onClick={() => setSelectedTripDetail(null)} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all border-2 border-white shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"><X size={20}/></button>
            </header>
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-4">
                {selectedTripDetail.bus.images && selectedTripDetail.bus.images.length > 0 ? (
                  selectedTripDetail.bus.images.map((img: any) => (
                    <div key={img.id} className="relative aspect-video border-2 border-black rounded-2xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-zinc-100">
                      <img src={img.url} alt={img.type} className="w-full h-full object-cover" />
                    </div>
                  ))
                ) : null}
              </div>
              <div className="space-y-4">
                <h4 className="text-xl font-black uppercase italic tracking-tighter">{selectedTripDetail.bus.busType.name}</h4>
                <div className="flex flex-wrap gap-2">
                    {selectedTripDetail.bus.facilities?.map((f: any) => (
                      <span key={f.id} className="px-3 py-1 bg-zinc-100 border-2 border-black rounded-lg text-[10px] font-black uppercase">
                        {f.name}
                      </span>
                    ))}
                </div>
              </div>
              
              <button 
                onClick={() => {
                  localStorage.setItem('selectedTrip', JSON.stringify(selectedTripDetail));
                  router.push(`/booking/${selectedTripDetail.id}`);
                }} 
                className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-400 hover:text-black transition-all"
              >
                Lanjutkan Pilih Kursi
              </button>

            </div>
          </div>
        </div>
      )}

      {/* NAVBAR DIPERBARUI DENGAN TOMBOL BACK */}
      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
           <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
             <ChevronLeft size={24}/>
           </button>
           <h1 className="text-2xl font-black tracking-tighter italic uppercase hidden md:block">LaloBus</h1>
        </div>
        <div className="flex items-center gap-4 text-right">
          <div>
            <p className="font-black text-sm uppercase">{originCity} &rarr; {destinationCity}</p>
            <p className="text-zinc-500 text-[10px] font-black uppercase italic">{date} • {pax} Penumpang</p>
          </div>
          <Link href="/" className="px-6 py-2.5 bg-white border-2 border-black rounded-lg font-black text-[10px] uppercase italic hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none">Ubah</Link>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white border-r-4 border-black p-6 hidden md:flex flex-col gap-6">
          <h3 className="font-black uppercase italic text-sm">Filter</h3>
          <div className="space-y-3">
            {['Pagi', 'Siang', 'Malam'].map(cat => (
              <label key={cat} className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={timeFilters.includes(cat)} onChange={() => setTimeFilters(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])} className="w-5 h-5 border-2 border-black rounded-md accent-black" />
                <span className="text-xs font-black uppercase">{cat}</span>
              </label>
            ))}
          </div>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto bg-zinc-50 custom-scrollbar">
          <h2 className="text-xl font-black mb-8 italic uppercase border-l-8 border-yellow-400 pl-4">Ditemukan {filteredTrips.length} Perjalanan</h2>
          <div className="space-y-8 max-w-5xl mx-auto">
            {loading ? (
              <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto mb-4 text-yellow-400" size={40} /><p className="font-black uppercase italic text-zinc-300">Sinkronisasi Jadwal...</p></div>
            ) : filteredTrips.map(trip => {
              const poRating = poStats[trip.poBus.id]?.avg || 'Baru';
              const poReviewCount = poStats[trip.poBus.id]?.count || 0;
              return (
                <div key={trip.id} onClick={() => setSelectedTripDetail(trip)} className="bg-white border-4 border-black border-l-16 rounded-[30px] p-8 flex justify-between items-center hover:bg-yellow-50 transition-all cursor-pointer shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex gap-6 items-center flex-1">
                    <div className="w-20 h-20 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden shrink-0">
                      {trip.poBus.logoUrl ? <img src={trip.poBus.logoUrl} className="w-full h-full object-cover" /> : <span className="font-black text-2xl">{trip.poBus.name.charAt(0)}</span>}
                    </div>
                    <div>
                      <h3 className="text-2xl font-black uppercase italic leading-none mb-2 tracking-tighter">{trip.poBus.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                         <div className="bg-yellow-400 border-2 border-black px-2 py-0.5 rounded-md text-[10px] font-black flex items-center gap-1"><Star size={10} fill="black"/>{poRating}</div>
                         <span className="text-[10px] font-bold text-zinc-500 uppercase">({poReviewCount} Ulasan)</span>
                      </div>
                      <button onClick={(e) => handleOpenReviews(e, trip.poBus.id, trip.poBus.name)} className="px-3 py-1 border-2 border-black rounded-lg text-[10px] font-black uppercase hover:bg-black hover:text-white transition-all">Lihat Ulasan</button>
                    </div>
                  </div>
                  <div className="flex items-center gap-8 bg-zinc-900 text-white p-6 rounded-3xl shrink-0">
                    <div className="text-center"><p className="text-2xl font-black italic">{formatTime(trip.departureTime)}</p><p className="text-[9px] uppercase text-zinc-400">{trip.originTerminal.cityName}</p></div>
                    <ChevronRight size={20} className="text-yellow-400" />
                    <div className="text-center"><p className="text-2xl font-black italic">{formatTime(trip.arrivalTime)}</p><p className="text-[9px] uppercase text-zinc-400">{trip.destinationTerminal.cityName}</p></div>
                  </div>
                  <div className="text-right shrink-0 ml-8">
                     <p className="text-[10px] font-black text-zinc-400 uppercase">Per Kursi</p>
                     <p className="text-3xl font-black text-green-600 tracking-tighter">{formatRupiah(trip.basePrice)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}

// --- 2. EXPORT DEFAULT DENGAN SUSPENSE ---
export default function SearchResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-yellow-500" size={48} />
        <p className="ml-4 font-black uppercase italic animate-pulse">Menyiapkan Tiket...</p>
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}