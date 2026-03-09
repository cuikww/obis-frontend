"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { customerApi } from '@/features/customer/services/customerApi';
import { TripResponse } from '@/features/customer/types';
import Link from 'next/link';
import { X, Bus as BusIcon, Info, ChevronRight, Loader2, Star } from 'lucide-react';

export default function SearchResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [trips, setTrips] = useState<TripResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilters, setTimeFilters] = useState<string[]>([]);
  
  // State untuk Modal Detail Bus
  const [selectedTripDetail, setSelectedTripDetail] = useState<TripResponse | null>(null);

  // State untuk Modal Daftar Review
  const [reviewModal, setReviewModal] = useState<{isOpen: boolean, poName: string, reviews: any[], loading: boolean}>({
    isOpen: false, poName: '', reviews: [], loading: false
  });

  // STATE BARU: Untuk menyimpan kalkulasi rating per PO secara otomatis
  const [poStats, setPoStats] = useState<Record<string, { avg: string, count: number }>>({});

  const originCity = searchParams.get('origin');
  const destinationCity = searchParams.get('destination');
  const date = searchParams.get('date');
  const pax = parseInt(searchParams.get('pax') || '1');

  // Ambil data pencarian tiket
  useEffect(() => {
    if (originCity && destinationCity && date) {
      customerApi.searchTrips({ originCity, destinationCity, departureDate: date })
        .then(setTrips)
        .catch(() => alert("Gagal mencari tiket."))
        .finally(() => setLoading(false));
    } else {
      router.push('/');
    }
  }, [originCity, destinationCity, date, router]);

  // EFEK BARU: Kalkulasi rating otomatis untuk setiap PO Bus yang ada di hasil pencarian
  useEffect(() => {
    const fetchPoStats = async () => {
      // Ambil ID PO yang unik saja agar tidak memanggil API berulang untuk PO yang sama
      const uniquePoIds = Array.from(new Set(trips.map(t => t.poBus.id)));
      
      uniquePoIds.forEach(async (poId) => {
        try {
          const reviews = await customerApi.getReviews(poId);
          if (reviews && reviews.length > 0) {
            const totalRating = reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
            const avg = (totalRating / reviews.length).toFixed(1);
            setPoStats(prev => ({
              ...prev,
              [poId]: { avg, count: reviews.length }
            }));
          }
        } catch (error) {
          console.error(`Gagal mengambil review untuk PO ${poId}`);
        }
      });
    };

    if (trips.length > 0) {
      fetchPoStats();
    }
  }, [trips]);

  const filteredTrips = useMemo(() => {
    return trips.filter(trip => {
      const availableSeats = trip.bus.capacity - (trip.bookedSeats?.length || 0);
      if (availableSeats < pax) return false;

      if (timeFilters.length > 0) {
        const hour = new Date(trip.departureTime).getHours();
        let category = '';
        if (hour >= 0 && hour < 12) category = 'Pagi';
        else if (hour >= 12 && hour < 18) category = 'Siang';
        else category = 'Malam';
        if (!timeFilters.includes(category)) return false;
      }
      return true;
    });
  }, [trips, timeFilters, pax]);

  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const formatRupiah = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);

  const handleOpenReviews = async (e: React.MouseEvent, poBusId: string, poName: string) => {
    e.stopPropagation(); 
    setReviewModal({ isOpen: true, poName, reviews: [], loading: true });
    try {
      const data = await customerApi.getReviews(poBusId);
      setReviewModal({ isOpen: true, poName, reviews: data, loading: false });
    } catch (err) {
      setReviewModal(prev => ({ ...prev, loading: false }));
      alert("Gagal memuat ulasan.");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-black">
      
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
                    
                    {/* Balasan dari Admin PO */}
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

      {/* MODAL DETAIL BUS & FOTO */}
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
                      <div className="absolute top-2 left-2 bg-yellow-400 px-2 py-0.5 border border-black text-[8px] font-black uppercase rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        {img.type}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 h-40 bg-zinc-100 border-2 border-dashed border-zinc-300 rounded-2xl flex items-center justify-center text-zinc-400 font-bold uppercase italic">
                    Belum ada foto armada
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end border-b-2 border-zinc-100 pb-2">
                  <div>
                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Tipe Bus</p>
                    <h4 className="text-xl font-black uppercase italic tracking-tighter">{selectedTripDetail.bus.busType.name}</h4>
                  </div>
                  <p className="text-sm font-black text-green-600 uppercase tracking-widest">{selectedTripDetail.bus.capacity} Kursi</p>
                </div>
                <p className="text-sm text-zinc-600 font-bold leading-relaxed">{selectedTripDetail.bus.busType.description}</p>
                
                <div>
                  <p className="text-[10px] font-black text-zinc-400 uppercase mb-2 tracking-widest">Fasilitas Tersedia</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedTripDetail.bus.facilities && selectedTripDetail.bus.facilities.map((f: any) => (
                      <span key={f.id} className="px-3 py-1 bg-zinc-100 border-2 border-black rounded-lg text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        {f.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  localStorage.setItem('selectedTrip', JSON.stringify(selectedTripDetail));
                  router.push(`/booking/${selectedTripDetail.id}`);
                }}
                className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"
              >
                Lanjutkan Pilih Kursi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-10 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-black tracking-tighter italic uppercase">LaloBus</h1>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-black text-sm leading-tight uppercase tracking-tighter">{originCity} &rarr; {destinationCity}</p>
            <p className="text-zinc-500 text-[10px] font-black uppercase italic">{date} • {pax} Penumpang</p>
          </div>
          <Link href="/" className="px-6 py-2.5 bg-white border-2 border-black rounded-lg font-black text-[10px] uppercase italic hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            Ubah
          </Link>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR FILTER */}
        <aside className="w-64 bg-white border-r-4 border-black p-6 hidden md:flex flex-col gap-6 overflow-y-auto custom-scrollbar">
          <div className="flex justify-between items-center border-b-2 border-zinc-100 pb-4">
            <h3 className="font-black uppercase italic text-sm">Filter</h3>
            <button onClick={() => setTimeFilters([])} className="text-blue-600 text-[10px] font-black uppercase hover:underline">Reset</button>
          </div>
          <div>
            <h4 className="text-[10px] font-black text-zinc-400 uppercase mb-4 tracking-widest">Waktu Berangkat</h4>
            <div className="space-y-3">
              {['Pagi', 'Siang', 'Malam'].map(cat => (
                <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={timeFilters.includes(cat)} 
                    onChange={() => setTimeFilters(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])} 
                    className="w-5 h-5 border-2 border-black rounded-md accent-black cursor-pointer" 
                  />
                  <span className="text-xs font-black uppercase group-hover:text-yellow-600 transition-colors">{cat}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* RESULTS AREA */}
        <main className="flex-1 p-8 overflow-y-auto bg-zinc-50 custom-scrollbar">
          <h2 className="text-xl font-black mb-8 italic uppercase tracking-tighter border-l-8 border-yellow-400 pl-4">Ditemukan {filteredTrips.length} Perjalanan</h2>
          
          <div className="space-y-8 max-w-5xl mx-auto">
            {loading ? (
              <div className="p-20 border-4 border-dashed border-zinc-200 rounded-[40px] text-center">
                <Loader2 className="animate-spin mx-auto mb-4 text-yellow-400" size={40} />
                <p className="font-black uppercase italic text-zinc-300 tracking-widest">Sinkronisasi Jadwal...</p>
              </div>
            ) : filteredTrips.length === 0 ? (
              <div className="p-10 border-4 border-black rounded-[40px] bg-white text-center shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
                <p className="font-black uppercase italic text-zinc-400">Tidak ada jadwal yang sesuai filter.</p>
              </div>
            ) : filteredTrips.map(trip => {
              const availableSeats = trip.bus.capacity - (trip.bookedSeats?.length || 0);
              
              // Ambil data dari state poStats (kalkulasi otomatis)
              const poRating = poStats[trip.poBus.id]?.avg || 'Baru';
              const poReviewCount = poStats[trip.poBus.id]?.count || 0;

              return (
                <div 
                  key={trip.id} 
                  onClick={() => setSelectedTripDetail(trip)}
                  className="group bg-white border-4 border-black border-l-16p rounded-[30px] p-6 lg:p-8 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 hover:bg-yellow-50 transition-all cursor-pointer shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] active:translate-y-1"
                >
                  {/* PO INFO & LOGO */}
                  <div className="flex gap-4 lg:gap-6 items-start flex-1 min-w-0 w-full">
                    <div className="w-20 h-20 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] shrink-0 relative mt-1">
                      {trip.poBus.logoUrl ? (
                        <img src={trip.poBus.logoUrl} alt={trip.poBus.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-black text-2xl uppercase italic">{trip.poBus.name.charAt(0)}</span>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl lg:text-2xl font-black uppercase italic leading-none mb-2 group-hover:text-blue-700 transition-colors tracking-tighter truncate">
                        {trip.poBus.name}
                      </h3>
                      
                      {/* STATS RATING & ULASAN */}
                      <div className="flex items-center gap-2 mb-2">
                         <div className="flex items-center gap-1 bg-yellow-400 border-2 border-black px-2 py-0.5 rounded-md text-[10px] font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                            <Star size={10} fill="currentColor" className="text-black" />
                            <span>{poRating}</span> 
                         </div>
                         <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                            ({poReviewCount} Ulasan)
                         </span>
                      </div>

                      <p className="text-zinc-500 text-[10px] font-black uppercase italic mb-3 tracking-wider truncate">
                        {trip.bus.busType.name}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-2">
                        {/* TOMBOL REVIEW */}
                        <button 
                          onClick={(e) => handleOpenReviews(e, trip.poBus.id, trip.poBus.name)}
                          className="flex items-center gap-1.5 px-3 py-1 bg-white text-zinc-600 border-2 border-black rounded-lg text-[10px] font-black uppercase hover:bg-yellow-400 hover:text-black transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                        >
                           Lihat Ulasan
                        </button>

                        <div className="hidden lg:flex flex-wrap gap-2">
                          {trip.bus.facilities && trip.bus.facilities.slice(0, 2).map((f: any) => (
                            <span key={f.id} className="px-2 py-1 bg-white border-2 border-black text-[8px] font-black rounded-md uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)]">
                              {f.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WAKTU & RUTE */}
                  <div className="shrink-0 flex items-center gap-4 lg:gap-8 bg-zinc-900 text-white p-4 lg:p-6 rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] w-full lg:w-auto justify-center">
                    <div className="text-center">
                      <p className="text-xl lg:text-2xl font-black italic tracking-tighter">{formatTime(trip.departureTime)}</p>
                      <p className="text-[9px] font-black uppercase text-zinc-400">{trip.originTerminal.cityName}</p>
                    </div>
                    <div className="flex flex-col items-center">
                      <ChevronRight size={20} className="text-yellow-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-xl lg:text-2xl font-black italic tracking-tighter">{formatTime(trip.arrivalTime)}</p>
                      <p className="text-[9px] font-black uppercase text-zinc-400">{trip.destinationTerminal.cityName}</p>
                    </div>
                  </div>

                  {/* HARGA & ACTION */}
                  <div className="shrink-0 flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto gap-4">
                    <div className="text-left lg:text-right">
                       <p className="text-[10px] font-black text-zinc-400 uppercase mb-1">Mulai Dari</p>
                       <p className="text-3xl lg:text-4xl font-black text-green-600 leading-none tracking-tighter drop-shadow-sm">{formatRupiah(trip.basePrice)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className="text-[10px] font-black text-red-500 uppercase bg-red-50 border-2 border-red-500 px-3 py-1 rounded-full shadow-[2px_2px_0px_0px_rgba(239,68,68,0.2)]">
                        Sisa {availableSeats} Kursi
                      </p>
                      <div className="hidden lg:flex items-center gap-2 font-black text-[10px] uppercase text-zinc-400 group-hover:text-black transition-colors bg-zinc-100 px-3 py-1 rounded-lg">
                        <Info size={12} /> Klik Untuk Pilih Kursi
                      </div>
                    </div>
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