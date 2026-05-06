"use client";
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { tripApi } from '@/features/admin-po/services/tripApi';
import { busApi } from '@/features/admin-po/services/busApi';
import { terminalApi } from '@/features/admin-po/services/terminalApi';
import { bookingApi } from '@/features/admin-po/services/bookingApi';
import { 
  Calendar, Plus, Search, Loader2, ArrowRight, Banknote, 
  Filter, Edit2, Trash2, Info, Ticket, Users, X
} from 'lucide-react';
import { format, isToday } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import AlertModal from '@/components/ui/AlertModal';

export default function TicketManagementPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'schedule' | 'offline'>('schedule');
  
  // Data States
  const [trips, setTrips] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [terminals, setTerminals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States (Jadwal)
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [schedulePeriod, setSchedulePeriod] = useState("UPCOMING");

  // Modal Form Trip (Create/Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    busId: '', originTerminalId: '', destinationTerminalId: '',
    departureTime: '', arrivalTime: '', basePrice: 0
  });

  // State Booking Offline (Kasir)
  const [offlineForm, setOfflineForm] = useState({
    tripId: '', contactEmail: 'offline@walkin.com', contactPhone: '',
    passengerName: '', passengerAge: 25, seatNumber: ''
  });
  const [offlineDateFilter, setOfflineDateFilter] = useState("");
  const [offlineSearchFilter, setOfflineSearchFilter] = useState("");
  
  // Visualisasi Kursi (Kasir)
  const [offlineBookedSeats, setOfflineBookedSeats] = useState<string[]>([]);
  const [offlineBusCapacity, setOfflineBusCapacity] = useState<number>(0);
  const [isFetchingSeats, setIsFetchingSeats] = useState(false);

  // Global Alert
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ 
    isOpen: false, title: '', message: '', type: 'info' 
  });

  useEffect(() => {
    setMounted(true);
    loadInitialData();
  }, []);

  // Fetch Kursi Terisi Saat Pilih Trip di Kasir
  useEffect(() => {
    if (offlineForm.tripId) {
      setIsFetchingSeats(true);
      const selectedTrip = trips.find(t => t.id === offlineForm.tripId);
      setOfflineBusCapacity(selectedTrip?.bus?.capacity || 40);
      
      tripApi.getManifest(offlineForm.tripId).then(data => {
        const booked = data.passengers?.map((p: any) => p.seatNumber) 
                     || data.passengerManifest?.map((p: any) => p.seatNumber) 
                     || [];
        setOfflineBookedSeats(booked);
      }).catch(err => {
        console.error("Gagal mengambil data kursi:", err);
      }).finally(() => {
        setIsFetchingSeats(false);
      });
    } else {
      setOfflineBookedSeats([]);
      setOfflineBusCapacity(0);
      setOfflineForm(prev => ({ ...prev, seatNumber: '' }));
    }
  }, [offlineForm.tripId, trips]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      // FIX TypeScript: Deklarasikan kembalian Promise.all sebagai <any>
      const [tripData, busData, terminalData] = await Promise.all<any>([
        tripApi.getAdminTrips().catch(() => []),
        busApi.getAll().catch(() => []),
        terminalApi.getAll().catch(() => [])
      ]);
      
      // FIX TypeScript: Gunakan "as any" untuk meyakinkan TS bahwa objek memiliki property data
      const validTripsArray = Array.isArray(tripData) ? tripData : ((tripData as any)?.data || []);
      setTrips(validTripsArray);
      
      setBuses(Array.isArray(busData) ? busData : ((busData as any)?.data || []));
      setTerminals(Array.isArray(terminalData) ? terminalData : ((terminalData as any)?.data || []));
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedTrips = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return trips
      .filter(trip => {
        const matchesSearch = 
          (trip.originTerminal?.cityName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trip.destinationTerminal?.cityName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trip.bus?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "ALL" || trip.status === statusFilter;
        
        const tripDate = new Date(trip.departureTime);
        let matchesPeriod = true;
        if (schedulePeriod === "UPCOMING") matchesPeriod = tripDate >= today;
        else if (schedulePeriod === "PAST") matchesPeriod = tripDate < today;

        return matchesSearch && matchesStatus && matchesPeriod;
      })
      .sort((a, b) => {
        if (schedulePeriod === "PAST") return new Date(b.departureTime).getTime() - new Date(a.departureTime).getTime();
        return new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
      });
  }, [trips, searchTerm, statusFilter, schedulePeriod]);

  const filteredOfflineTrips = useMemo(() => {
    return trips.filter(trip => {
      if (trip.status !== 'SCHEDULED') return false; 
      
      if (offlineDateFilter) {
        const tripDate = format(new Date(trip.departureTime), 'yyyy-MM-dd');
        if (tripDate !== offlineDateFilter) return false;
      }

      if (offlineSearchFilter) {
        const searchLower = offlineSearchFilter.toLowerCase();
        const origin = trip.originTerminal?.cityName?.toLowerCase() || "";
        const dest = trip.destinationTerminal?.cityName?.toLowerCase() || "";
        const bus = trip.bus?.name?.toLowerCase() || "";
        
        if (!origin.includes(searchLower) && !dest.includes(searchLower) && !bus.includes(searchLower)) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());
  }, [trips, offlineDateFilter, offlineSearchFilter]);

  const openForm = (trip?: any) => {
    if (trip) {
      setEditingTripId(trip.id);
      setFormData({
        busId: trip.bus?.id || '',
        originTerminalId: trip.originTerminal?.id || '',
        destinationTerminalId: trip.destinationTerminal?.id || '',
        departureTime: format(new Date(trip.departureTime), "yyyy-MM-dd'T'HH:mm"),
        arrivalTime: format(new Date(trip.arrivalTime), "yyyy-MM-dd'T'HH:mm"),
        basePrice: trip.basePrice
      });
    } else {
      setEditingTripId(null);
      setFormData({ busId: '', originTerminalId: '', destinationTerminalId: '', departureTime: '', arrivalTime: '', basePrice: 0 });
    }
    setIsModalOpen(true);
  };

  const handleSaveTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        departureTime: new Date(formData.departureTime).toISOString(),
        arrivalTime: new Date(formData.arrivalTime).toISOString(),
        basePrice: Number(formData.basePrice)
      };

      if (editingTripId) await tripApi.update(editingTripId, payload);
      else await tripApi.create(payload);
      
      setIsModalOpen(false);
      setEditingTripId(null);
      await loadInitialData();
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data perjalanan disimpan.', type: 'success' });
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: err.response?.data?.message || "Gagal menyimpan data.", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTrip = async (id: string) => {
    if (confirm("Hapus jadwal perjalanan ini secara permanen?")) {
      try {
        await tripApi.delete(id);
        await loadInitialData();
        setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Jadwal dihapus.', type: 'success' });
      } catch (err: any) {
        setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Tidak dapat menghapus jadwal yang memiliki transaksi aktif.', type: 'error' });
      }
    }
  };

  const handleOfflineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offlineForm.tripId) return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Pilih jadwal terlebih dahulu.', type: 'info' });
    if (!offlineForm.seatNumber) return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Pilih kursi pada denah.', type: 'info' });

    setIsSubmitting(true);
    try {
      const payload = {
        tripId: offlineForm.tripId,
        contactEmail: offlineForm.contactEmail,
        contactPhone: offlineForm.contactPhone,
        passengers: [{
          name: offlineForm.passengerName,
          age: offlineForm.passengerAge,
          seatNumber: offlineForm.seatNumber
        }]
      };

      await bookingApi.createOffline(payload);
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Tiket kasir berhasil diterbitkan.', type: 'success' });
      
      setOfflineBookedSeats([...offlineBookedSeats, offlineForm.seatNumber]);
      setOfflineForm({ ...offlineForm, passengerName: '', seatNumber: '', contactPhone: '' });
      loadInitialData(); // Refresh available seats indirectly
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: err.response?.data?.message || "Gagal membuat booking offline.", type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  }; 

  const renderSeatMap = () => {
    if (!offlineForm.tripId) {
      return (
        <div className="h-40 flex items-center justify-center border-4 border-dashed border-zinc-200 rounded-3xl bg-zinc-50">
          <p className="text-xs font-black uppercase text-zinc-400 italic tracking-widest">Pilih Jadwal untuk melihat kursi</p>
        </div>
      );
    }

    if (isFetchingSeats) {
      return (
        <div className="h-40 flex items-center justify-center border-4 border-black rounded-3xl bg-zinc-50">
          <Loader2 className="animate-spin text-black" size={24} />
        </div>
      );
    }

    const rows = Math.ceil(offlineBusCapacity / 4);
    const seatMap = [];

    for (let i = 1; i <= rows; i++) {
      const rowSeats = ['A', 'B', 'C', 'D'].map(col => {
        const seatNum = `${i}${col}`;
        if ((i - 1) * 4 + ['A', 'B', 'C', 'D'].indexOf(col) + 1 > offlineBusCapacity) return null;
        
        const isBooked = offlineBookedSeats.includes(seatNum);
        const isSelected = offlineForm.seatNumber === seatNum;

        return (
          <button
            key={seatNum} type="button" disabled={isBooked}
            onClick={() => setOfflineForm({ ...offlineForm, seatNumber: seatNum })}
            className={`w-12 h-12 rounded-xl font-black text-[10px] flex items-center justify-center border-2 transition-all ${
              isBooked ? 'bg-zinc-200 border-zinc-300 text-zinc-400 cursor-not-allowed'
              : isSelected ? 'bg-yellow-400 border-black text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] -translate-y-1'
              : 'bg-white border-black text-black hover:bg-yellow-100 hover:-translate-y-0.5 shadow-sm'
            }`}
            title={isBooked ? 'Sudah Dipesan' : 'Tersedia'}
          >
            {seatNum}
          </button>
        );
      });

      seatMap.push(
        <div key={i} className="flex justify-center items-center gap-2 mb-3">
          {rowSeats[0]} {rowSeats[1]}
          <div className="w-8"></div>
          {rowSeats[2]} {rowSeats[3]}
        </div>
      );
    }

    return (
      <div className="p-6 bg-zinc-50 border-4 border-black rounded-3xl max-h-80 overflow-y-auto custom-scrollbar relative">
        <div className="flex justify-end mb-6 border-b-4 border-zinc-200 pb-4">
           <div className="w-12 h-12 rounded-full border-4 border-zinc-300 flex items-center justify-center">
             <div className="w-2 h-6 bg-zinc-300 rotate-45"></div>
           </div>
        </div>
        {seatMap}
      </div>
    );
  };

  if (!mounted) return null;

  return (
    <div className="p-4 md:p-10 space-y-8 font-sans bg-white min-h-screen text-black pb-20">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      <header className="border-b-4 border-black pb-6">
        <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter">Jadwal & Tiket</h2>
        <div className="flex flex-wrap gap-4 md:gap-8 mt-6">
          <button onClick={() => setActiveTab('schedule')} className={`pb-2 text-xs md:text-sm font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'schedule' ? 'border-black text-black' : 'border-transparent text-zinc-400'}`}>Jadwal & Manifes</button>
          <button onClick={() => setActiveTab('offline')} className={`pb-2 text-xs md:text-sm font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'offline' ? 'border-black text-black' : 'border-transparent text-zinc-400'}`}>Booking Offline (Kasir)</button>
        </div>
      </header>

      {/* ==================================================== */}
      {/* TAB 1: JADWAL & MANIFES */}
      {/* ==================================================== */}
      {activeTab === 'schedule' ? (
        <main className="space-y-6 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
              <input type="text" placeholder="Cari Rute / Armada..." className="w-full pl-12 pr-4 py-4 bg-zinc-50 border-4 border-black rounded-2xl font-bold outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-white transition-all text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            
            <div className="md:col-span-3 relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <select className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase text-[10px] appearance-none cursor-pointer shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-yellow-50" value={schedulePeriod} onChange={(e) => setSchedulePeriod(e.target.value)}>
                <option value="UPCOMING">Jadwal Aktif</option>
                <option value="PAST">Riwayat Lampau</option>
                <option value="ALL">Semua Waktu</option>
              </select>
            </div>

            <div className="md:col-span-3 relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <select className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase text-[10px] appearance-none cursor-pointer shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-yellow-50" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">Semua Status</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="DEPARTED">Departed</option>
                <option value="ARRIVED">Arrived</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            
            <button onClick={() => openForm()} className="md:col-span-2 bg-yellow-400 border-4 border-black rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none text-sm py-3">
              <Plus size={20} /> Baru
            </button>
          </div>

          {/* FIX TAILWIND: rounded-[2rem] diubah menjadi rounded-4xl */}
          <div className="bg-white border-4 border-black rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            <div className="overflow-x-auto">
              {/* FIX TAILWIND: min-w-[900px] diubah menjadi min-w-225 jika versi tailwind mendukung */}
              <table className="w-full text-left min-w-225">
                <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-widest border-b-4 border-black">
                  <tr>
                    <th className="p-6">Keberangkatan</th>
                    <th className="p-6">Rute Trip</th>
                    <th className="p-6">Unit Armada</th>
                    <th className="p-6 text-center">Status</th>
                    <th className="p-6 text-right">Aksi & Navigasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y-4 divide-zinc-100">
                  {loading ? (
                    <tr><td colSpan={5} className="p-20 text-center font-black animate-pulse text-zinc-300 uppercase italic">Sinkronisasi Jadwal...</td></tr>
                  ) : filteredAndSortedTrips.length === 0 ? (
                    <tr><td colSpan={5} className="p-20 text-center font-black text-zinc-300 uppercase italic">Data tidak ditemukan.</td></tr>
                  ) : filteredAndSortedTrips.map((trip) => (
                    <tr key={trip.id} className="hover:bg-yellow-50/50 transition-colors">
                      <td className="p-6" suppressHydrationWarning>
                        {isToday(new Date(trip.departureTime)) && <span className="px-2 py-0.5 bg-red-500 text-white rounded text-[7px] font-black uppercase inline-block mb-1 animate-pulse">Hari Ini</span>}
                        <p className="font-black text-xs uppercase">{format(new Date(trip.departureTime), 'dd MMM yyyy', { locale: localeID })}</p>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase">{format(new Date(trip.departureTime), 'HH:mm')} WITA</p>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-2 font-black uppercase italic text-xs">
                          {trip.originTerminal?.cityName?.split(' ')[1]} 
                          <ArrowRight size={12} className="text-yellow-500" strokeWidth={3}/> 
                          {trip.destinationTerminal?.cityName?.split(' ')[1]}
                        </div>
                        <p className="text-[8px] font-bold text-zinc-400 uppercase truncate w-40 tracking-tighter mt-1">{trip.originTerminal?.name}</p>
                      </td>
                      <td className="p-6">
                        <p className="font-black uppercase text-xs truncate w-44">{trip.bus?.name}</p>
                        <p className="text-[8px] text-zinc-400 font-bold uppercase">{trip.bus?.busType?.name}</p>
                      </td>
                      <td className="p-6 text-center">
                        <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black border-2 border-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                          trip.status === 'SCHEDULED' ? 'bg-emerald-400' : 
                          trip.status === 'DEPARTED' ? 'bg-blue-400 text-white' : 
                          trip.status === 'CANCELLED' ? 'bg-red-500 text-white' : 'bg-zinc-100'
                        }`}>
                          {trip.status}
                        </span>
                      </td>
                      <td className="p-6 text-right space-x-2 whitespace-nowrap">
                        <Link href={`/admin-po/tickets/${trip.id}/manifest`} className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none">
                          <Users size={14} /> Manifes
                        </Link>
                        <button onClick={() => openForm(trip)} className="p-2.5 bg-white border-2 border-black rounded-xl hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"><Edit2 size={16}/></button>
                        <button onClick={() => handleDeleteTrip(trip.id)} className="p-2.5 bg-white border-2 border-black rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>

      ) : (

        // ====================================================
        // TAB 2: OFFLINE BOOKING (KASIR DENGAN SEAT MAP VISUAL)
        // ====================================================
        <section className="animate-in fade-in duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* FIX TAILWIND: rounded-[2rem] diubah menjadi rounded-4xl */}
            <div className="lg:col-span-8 bg-white border-4 border-black rounded-4xl p-6 md:p-10 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="mb-8 border-b-4 border-black pb-6 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl md:text-4xl font-black uppercase italic tracking-tighter flex items-center gap-3">
                    Aplikasi Kasir <Banknote size={28} className="text-green-500" />
                  </h3>
                  <p className="text-[10px] md:text-xs font-bold text-zinc-500 uppercase tracking-widest mt-2">Daftarkan penumpang walk-in</p>
                </div>
              </div>

              <form onSubmit={handleOfflineSubmit} className="space-y-8">
                {/* 1. Pilih Jadwal */}
                <div className="space-y-3 p-6 rounded-3xl border-4 border-black bg-zinc-50">
                  <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em] ml-1">1. Cari & Pilih Jadwal</label>
                  <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <div className="relative flex-1">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                      <input 
                        type="date" value={offlineDateFilter} onChange={(e) => setOfflineDateFilter(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-black rounded-xl font-bold text-xs md:text-sm outline-none focus:border-yellow-400 uppercase bg-white"
                      />
                    </div>
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                      <input 
                        type="text" placeholder="Kota / Armada..." value={offlineSearchFilter} onChange={(e) => setOfflineSearchFilter(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-black rounded-xl font-bold text-xs md:text-sm outline-none focus:border-yellow-400 bg-white"
                      />
                    </div>
                    {(offlineDateFilter || offlineSearchFilter) && (
                      <button type="button" onClick={() => { setOfflineDateFilter(""); setOfflineSearchFilter(""); }} className="px-4 border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all bg-white py-3 md:py-0">
                        Reset
                      </button>
                    )}
                  </div>
                  <select 
                    required value={offlineForm.tripId} onChange={e => setOfflineForm({...offlineForm, tripId: e.target.value})}
                    className="w-full p-4 border-4 border-black rounded-2xl font-bold bg-white outline-none text-xs md:text-sm cursor-pointer hover:bg-yellow-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]"
                  >
                    <option value="">-- Pilih Trip dari hasil pencarian --</option>
                    {filteredOfflineTrips.map(trip => (
                      <option key={trip.id} value={trip.id}>
                        [{format(new Date(trip.departureTime), 'dd/MM HH:mm')} WITA] {trip.bus?.name} ({trip.originTerminal?.cityName.split(' ')[1]} - {trip.destinationTerminal?.cityName.split(' ')[1]}) : Rp{trip.basePrice.toLocaleString('id-ID')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Visual Seat Map & Form Penumpang */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em] ml-1 flex justify-between">
                        <span>2. Pilih Kursi</span>
                        <span className="text-yellow-500">{offlineBookedSeats.length} / {offlineBusCapacity || '-'} Terisi</span>
                      </label>
                      {renderSeatMap()}
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.2em] ml-1">3. Identitas Penumpang</label>
                      <div className="p-6 border-4 border-black rounded-3xl bg-white space-y-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                        <div className="space-y-2">
                          <p className="text-[10px] font-black uppercase text-zinc-500">Nama Penumpang</p>
                          <input 
                            required type="text" placeholder="Nama Lengkap" value={offlineForm.passengerName}
                            onChange={e => setOfflineForm({...offlineForm, passengerName: e.target.value})}
                            className="w-full p-3 border-2 border-black rounded-xl font-bold text-sm outline-none focus:bg-yellow-50"
                          />
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] font-black uppercase text-zinc-500">No. Kontak (HP/WA)</p>
                          <input 
                            required type="text" placeholder="0812..." value={offlineForm.contactPhone}
                            onChange={e => setOfflineForm({...offlineForm, contactPhone: e.target.value})}
                            className="w-full p-3 border-2 border-black rounded-xl font-bold text-sm outline-none focus:bg-yellow-50"
                          />
                        </div>
                        <div className="p-4 bg-zinc-100 border-2 border-dashed border-zinc-300 rounded-xl flex justify-between items-center">
                           <span className="text-[10px] font-black uppercase text-zinc-500">Kursi Dipilih:</span>
                           <span className={`text-xl font-black ${offlineForm.seatNumber ? 'text-blue-600' : 'text-red-500'}`}>
                             {offlineForm.seatNumber || 'BELUM DIPILIH'}
                           </span>
                        </div>
                      </div>
                   </div>
                </div>

                <div className="flex justify-end pt-4 border-t-4 border-black">
                  <button 
                    type="submit" disabled={isSubmitting || filteredOfflineTrips.length === 0 || !offlineForm.seatNumber} 
                    className="w-full md:w-auto bg-black text-white px-12 py-5 rounded-2xl font-black uppercase italic shadow-[8px_8px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 active:shadow-none flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Ticket size={24} />} CETAK TIKET
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-4">
              {/* FIX TAILWIND: rounded-[2rem] diubah menjadi rounded-4xl */}
              <div className="bg-yellow-50 border-4 border-black rounded-4xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sticky top-10">
                 <h4 className="font-black uppercase italic border-b-2 border-black pb-2 mb-4 flex items-center gap-2"><Info size={16}/> Cara Input Kasir</h4>
                 <ul className="text-xs font-bold text-zinc-700 space-y-4">
                    <li className="flex items-start gap-2">
                       <span className="bg-black text-white w-4 h-4 flex items-center justify-center rounded text-[8px] shrink-0 mt-0.5">1</span>
                       Pilih jadwal rute menggunakan filter tanggal/nama kota.
                    </li>
                    <li className="flex items-start gap-2">
                       <span className="bg-black text-white w-4 h-4 flex items-center justify-center rounded text-[8px] shrink-0 mt-0.5">2</span>
                       Klik pada <strong className="bg-white border px-1 border-black">Kursi Putih</strong> di visual map. Kursi Abu-abu sudah terisi.
                    </li>
                    <li className="flex items-start gap-2">
                       <span className="bg-black text-white w-4 h-4 flex items-center justify-center rounded text-[8px] shrink-0 mt-0.5">3</span>
                       Isi nama dan No WhatsApp (opsional e-ticket akan terkirim).
                    </li>
                 </ul>
                 <div className="mt-8 pt-4 border-t-2 border-black/10">
                   <p className="text-[10px] font-black uppercase text-zinc-400 mb-2">Keterangan Warna Kursi:</p>
                   <div className="flex gap-2 text-[10px] font-bold items-center"><div className="w-3 h-3 bg-white border border-black"></div> Tersedia</div>
                   <div className="flex gap-2 text-[10px] font-bold items-center mt-1"><div className="w-3 h-3 bg-zinc-300 border border-zinc-400"></div> Terisi</div>
                   <div className="flex gap-2 text-[10px] font-bold items-center mt-1"><div className="w-3 h-3 bg-yellow-400 border border-black"></div> Pilihan Anda</div>
                 </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MODAL FORM TRIP (CREATE & EDIT TRIP) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto font-sans text-black">
          {/* FIX TAILWIND: rounded-[2rem] diubah menjadi rounded-4xl */}
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-4xl shadow-[20px_20px_0px_0px_rgba(0,0,0,0.5)] my-auto overflow-hidden animate-in zoom-in duration-300">
            <header className="bg-yellow-400 p-6 md:p-8 border-b-4 border-black flex justify-between items-center font-black italic uppercase">
              <h3 className="text-2xl md:text-3xl tracking-tighter">{editingTripId ? 'Edit Jadwal' : 'Trip Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white hover:rotate-90 transition-all"><X size={20}/></button>
            </header>
            <form onSubmit={handleSaveTrip} className="p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 text-black">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Armada & Rute</label>
                <select required className="w-full p-4 border-2 border-black rounded-xl font-bold bg-zinc-50 outline-none text-xs" value={formData.busId} onChange={e => setFormData({...formData, busId: e.target.value})}>
                  <option value="">Pilih Armada</option>
                  {buses.map(b => <option key={b.id} value={b.id}>{b.name} ({b.busType?.name})</option>)}
                </select>
                <select required className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50 outline-none" value={formData.originTerminalId} onChange={e => setFormData({...formData, originTerminalId: e.target.value})}>
                  <option value="">Terminal Asal</option>
                  {terminals.map(t => <option key={t.id} value={t.id}>{t.name} ({t.cityName})</option>)}
                </select>
                <select required className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50 outline-none" value={formData.destinationTerminalId} onChange={e => setFormData({...formData, destinationTerminalId: e.target.value})}>
                  <option value="">Terminal Tujuan</option>
                  {terminals.map(t => <option key={t.id} value={t.id}>{t.name} ({t.cityName})</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Waktu & Harga</label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[8px] font-black text-zinc-500 ml-1 uppercase leading-none tracking-widest">Berangkat</p>
                    <input required type="datetime-local" className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50" value={formData.departureTime} onChange={e => setFormData({...formData, departureTime: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[8px] font-black text-zinc-500 ml-1 uppercase leading-none tracking-widest">Tiba</p>
                    <input required type="datetime-local" className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50" value={formData.arrivalTime} onChange={e => setFormData({...formData, arrivalTime: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-zinc-500 ml-1 uppercase leading-none tracking-widest">Harga Dasar Tiket (IDR)</p>
                  <input required type="number" className="w-full p-4 bg-zinc-950 text-yellow-400 border-2 border-black rounded-xl font-black text-xl outline-none" value={formData.basePrice} onChange={e => setFormData({...formData, basePrice: parseInt(e.target.value)})} placeholder="150000" />
                </div>
              </div>
              <div className="md:col-span-2 flex justify-end gap-4 border-t-4 border-zinc-100 pt-8">
                <button type="button" onClick={() => setIsModalOpen(false)} className="font-black uppercase text-xs text-zinc-400 hover:text-black transition-all px-4">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-black text-white px-8 md:px-12 py-4 md:py-5 rounded-2xl font-black uppercase italic border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:scale-95 transition-all flex items-center gap-3">
                  {isSubmitting ? <Loader2 className="animate-spin" /> : editingTripId ? 'SIMPAN PERUBAHAN' : 'AKTIFKAN TRIP'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}