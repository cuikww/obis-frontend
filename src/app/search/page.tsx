"use client";
import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { customerApi } from '@/features/customer/services/customerApi';
import { TripResponse } from '@/features/customer/types';
import Link from 'next/link';
import { 
  X, Bus as BusIcon, ChevronRight, Loader2, Star, ChevronLeft, 
  Filter, MapPin, MessageSquare, MapPinned, Navigation, Building, ArrowRight, Clock, SearchX, SlidersHorizontal 
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';
import SiteHeader from '@/components/layout/SiteHeader';
import PoAvatar from '@/components/ui/PoAvatar';
import { formatRupiah, formatTimeWita, hourWita, formatDateWita, durationBetween, shortCity } from '@/lib/format';

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [trips, setTrips] = useState<TripResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilters, setTimeFilters] = useState<string[]>([]);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [typeFilters, setTypeFilters] = useState<string[]>([]);
  const [sort, setSort] = useState<'time' | 'price' | 'rating'>('time');
  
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
    if (trips.length === 0) return;
    customerApi.getAllReviews().then((reviews: any[]) => {
      const acc: Record<string, { sum: number; count: number }> = {};
      reviews.forEach((r) => { const k = r.poBus?.id; if (!k) return; acc[k] = acc[k] || { sum: 0, count: 0 }; acc[k].sum += r.rating; acc[k].count += 1; });
      const out: Record<string, { avg: string; count: number }> = {};
      Object.entries(acc).forEach(([k, v]) => { out[k] = { avg: (v.sum / v.count).toFixed(1), count: v.count }; });
      setPoStats(out);
    }).catch(() => {});
  }, [trips]);

  const busTypes = useMemo(() => Array.from(new Set(trips.map((t) => t.bus.busType.name))), [trips]);

  const filteredTrips = useMemo(() => {
    const list = trips.filter((trip) => {
      const availableSeats = trip.bus.capacity - (trip.bookedSeats?.length || 0);
      if (availableSeats < pax) return false;
      if (timeFilters.length > 0) {
        const h = hourWita(trip.departureTime);
        const category = h < 12 ? 'Pagi' : h < 18 ? 'Siang' : 'Malam';
        if (!timeFilters.includes(category)) return false;
      }
      if (typeFilters.length > 0 && !typeFilters.includes(trip.bus.busType.name)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === 'price') return Number(a.basePrice) - Number(b.basePrice);
      if (sort === 'rating') return Number(poStats[b.poBus.id]?.avg || 0) - Number(poStats[a.poBus.id]?.avg || 0);
      return new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
    });
  }, [trips, timeFilters, typeFilters, sort, pax, poStats]);

  const formatTime = formatTimeWita;
  const formatDateFull = formatDateWita;
  const seatsLeft = (t: TripResponse) => t.bus.capacity - (t.bookedSeats?.length || 0);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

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
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#fffdf5] text-ink">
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

      <SiteHeader />

      {/* Ringkasan pencarian */}
      <div className="border-b-2 border-ink bg-brand-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} aria-label="Kembali" className="btn-light btn-sm h-10 w-10 !p-0"><ChevronLeft size={18} /></button>
            <div>
              <p className="flex flex-wrap items-center gap-2 font-display text-lg font-extrabold md:text-2xl">
                {shortCity(originCity)} <ArrowRight size={18} /> {shortCity(destinationCity)}
              </p>
              <p className="text-xs font-bold text-ink/70 md:text-sm">{date && formatDateFull(`${date}T12:00:00+08:00`)} · {pax} penumpang</p>
            </div>
          </div>
          <Link href="/#cari" className="btn-light btn-sm">Ubah pencarian</Link>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-4 py-8 md:px-6">
        <aside className="hidden w-60 shrink-0 md:block" aria-label="Filter">
          <div className="card sticky top-24 space-y-6 p-5">
            <FilterGroup title="Waktu berangkat" options={['Pagi', 'Siang', 'Malam']} hints={{ Pagi: '< 12.00', Siang: '12.00 - 18.00', Malam: '≥ 18.00' }} value={timeFilters} onToggle={(v) => toggle(timeFilters, setTimeFilters, v)} />
            {busTypes.length > 1 && <FilterGroup title="Kelas bus" options={busTypes} value={typeFilters} onToggle={(v) => toggle(typeFilters, setTypeFilters, v)} />}
            {(timeFilters.length > 0 || typeFilters.length > 0) && (
              <button onClick={() => { setTimeFilters([]); setTypeFilters([]); }} className="text-xs font-bold underline underline-offset-2">Reset filter</button>
            )}
          </div>
        </aside>

        <main id="konten" className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-xl font-extrabold md:text-2xl">
              {loading ? 'Mencari perjalanan...' : `${filteredTrips.length} perjalanan tersedia`}
            </h1>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowMobileFilter(true)} className="btn-light btn-sm md:hidden"><SlidersHorizontal size={14} /> Filter</button>
              <label className="sr-only" htmlFor="urut">Urutkan</label>
              <select id="urut" value={sort} onChange={(e) => setSort(e.target.value as any)} className="field !w-auto !py-2 text-xs">
                <option value="time">Berangkat paling awal</option>
                <option value="price">Harga termurah</option>
                <option value="rating">Rating tertinggi</option>
              </select>
            </div>
          </div>

          <div className="space-y-5 pb-10">
            {loading && Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-44 rounded-2xl" />)}

            {!loading && filteredTrips.length === 0 && (
              <div className="card flex flex-col items-center px-6 py-12 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/empty-search.svg" alt="" className="mb-4 w-64" />
                <h2 className="font-display text-xl font-extrabold">Belum ada jadwal yang cocok</h2>
                <p className="mt-2 max-w-md text-sm font-medium text-ink/70">
                  {trips.length > 0 ? 'Coba longgarkan filter atau kurangi jumlah penumpang.' : 'Tidak ada bus di tanggal ini. Coba tanggal lain atau rute berbeda.'}
                </p>
                <Link href="/#cari" className="btn-primary mt-6">Cari tanggal lain</Link>
              </div>
            )}

            {!loading && filteredTrips.map((trip) => {
              const stat = poStats[trip.poBus.id];
              const left = seatsLeft(trip);
              return (
                <article
                  key={trip.id}
                  onClick={() => setSelectedTripDetail(trip)}
                  onKeyDown={(e) => { if (e.key === 'Enter') setSelectedTripDetail(trip); }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${trip.poBus.name}, berangkat ${formatTime(trip.departureTime)}`}
                  className="card group cursor-pointer p-5 transition hover:-translate-y-0.5 hover:shadow-brut-lg md:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <PoAvatar name={trip.poBus.name} src={trip.poBus.logoUrl} size={48} />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-extrabold">{trip.poBus.name}</h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold">
                          <span className="chip !px-2 !py-0.5 bg-brand-400">{trip.bus.busType.name}</span>
                          <button onClick={(e) => handleOpenReviews(e, trip.poBus.id, trip.poBus.name)} className="inline-flex items-center gap-1 hover:underline">
                            <Star size={13} className="fill-brand-400" /> {stat ? stat.avg : 'Baru'} {stat && <span className="font-medium text-zinc-500">({stat.count} ulasan)</span>}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-extrabold md:text-3xl">{formatRupiah(trip.basePrice)}</p>
                      <p className="text-[11px] font-bold tracking-widest text-zinc-500 uppercase">per kursi</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border-2 border-ink bg-brand-50 p-4">
                    <div>
                      <p className="font-display text-2xl font-extrabold">{formatTime(trip.departureTime)}</p>
                      <button onClick={(e) => handleOpenTerminalDetail(e, trip.originTerminal)} className="mt-0.5 inline-flex items-center gap-1 text-left text-xs font-bold hover:underline"><MapPinned size={12} className="shrink-0" /> {trip.originTerminal.name}</button>
                    </div>
                    <div className="flex flex-col items-center text-[11px] font-bold text-zinc-600">
                      <span className="flex items-center gap-1"><Clock size={12} /> {durationBetween(trip.departureTime, trip.arrivalTime)}</span>
                      <span className="my-1 flex w-20 items-center gap-1 sm:w-28"><span className="h-0.5 flex-1 bg-ink" /><BusIcon size={16} /><span className="h-0.5 flex-1 bg-ink" /></span>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-extrabold">{formatTime(trip.arrivalTime)}</p>
                      <button onClick={(e) => handleOpenTerminalDetail(e, trip.destinationTerminal)} className="mt-0.5 inline-flex items-center gap-1 text-right text-xs font-bold hover:underline"><MapPinned size={12} className="shrink-0" /> {trip.destinationTerminal.name}</button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {trip.bus.facilities?.slice(0, 4).map((f: any) => <span key={f.id} className="rounded-md border border-ink/30 bg-white px-2 py-0.5 text-[11px] font-bold text-ink/70">{f.name}</span>)}
                      {(trip.bus.facilities?.length || 0) > 4 && <span className="px-1 py-0.5 text-[11px] font-bold text-zinc-500">+{trip.bus.facilities.length - 4}</span>}
                    </div>
                    <span className={`text-xs font-extrabold ${left <= 5 ? 'text-lava-600' : 'text-sea-700'}`}>{left <= 5 ? `Tinggal ${left} kursi!` : `${left} kursi tersedia`}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </main>
      </div>

      {showMobileFilter && (
        <div className="fixed inset-0 z-[100] md:hidden" role="dialog" aria-modal="true" aria-label="Filter">
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setShowMobileFilter(false)} />
          <div className="absolute bottom-0 max-h-[85vh] w-full space-y-6 overflow-y-auto rounded-t-[28px] border-t-2 border-ink bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold">Filter</h2>
              <button onClick={() => setShowMobileFilter(false)} aria-label="Tutup filter" className="btn-light btn-sm h-9 w-9 !p-0"><X size={18} /></button>
            </div>
            <FilterGroup title="Waktu berangkat" options={['Pagi', 'Siang', 'Malam']} hints={{ Pagi: '< 12.00', Siang: '12.00 - 18.00', Malam: '≥ 18.00' }} value={timeFilters} onToggle={(v) => toggle(timeFilters, setTimeFilters, v)} />
            {busTypes.length > 1 && <FilterGroup title="Kelas bus" options={busTypes} value={typeFilters} onToggle={(v) => toggle(typeFilters, setTypeFilters, v)} />}
            <button onClick={() => setShowMobileFilter(false)} className="btn-dark w-full">Tampilkan {filteredTrips.length} hasil</button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, options, value, onToggle, hints }: { title: string; options: string[]; value: string[]; onToggle: (v: string) => void; hints?: Record<string, string> }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[11px] font-extrabold tracking-widest text-zinc-500 uppercase">{title}</legend>
      <div className="space-y-2.5">
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-3 text-sm font-bold">
            <input type="checkbox" checked={value.includes(o)} onChange={() => onToggle(o)} className="h-5 w-5 rounded-md border-2 border-ink accent-ink" />
            <span>{o}</span>
            {hints?.[o] && <span className="ml-auto text-[11px] font-semibold text-zinc-500">{hints[o]}</span>}
          </label>
        ))}
      </div>
    </fieldset>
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