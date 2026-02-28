"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { tripApi } from '@/features/admin-po/services/tripApi';
import { busApi } from '@/features/admin-po/services/busApi';
import { terminalApi } from '@/features/admin-po/services/terminalApi';
import { 
  Calendar, Bus as BusIcon, Plus, Search, Printer, 
  Loader2, ArrowRight, User, Phone, Banknote, X, Filter, Edit2, Trash2, MapPin, Clock, Info, Ticket, RefreshCcw
} from 'lucide-react';
import { format } from 'date-fns';

export default function TicketManagementPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'schedule' | 'offline'>('schedule');
  const [trips, setTrips] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [terminals, setTerminals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedTripDetails, setSelectedTripDetails] = useState<any>(null);
  const [manifestData, setManifestData] = useState<any>(null);
  const [manifestLoading, setManifestLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    busId: '', originTerminalId: '', destinationTerminalId: '',
    departureTime: '', arrivalTime: '', basePrice: 0
  });

  useEffect(() => {
    setMounted(true);
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [tripData, busData, terminalData] = await Promise.all([
        tripApi.getAdminTrips().catch(() => []),
        busApi.getAll().catch(() => []),
        terminalApi.getAll().catch(() => [])
      ]);
      setTrips(tripData);
      setBuses(busData);
      setTerminals(terminalData);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedTrips = useMemo(() => {
    return trips
      .filter(trip => {
        const matchesSearch = 
          (trip.originTerminal?.cityName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trip.destinationTerminal?.cityName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          (trip.bus?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "ALL" || trip.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());
  }, [trips, searchTerm, statusFilter]);

  const handleViewDetails = async (trip: any) => {
    setSelectedTripDetails(trip);
    setManifestLoading(true);
    try {
      const data = await tripApi.getManifest(trip.id);
      setManifestData(data);
    } catch (err) {
      console.error("Gagal memuat manifest");
    } finally {
      setManifestLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedTripDetails) return;
    try {
      setIsSubmitting(true);
      await tripApi.updateStatus(selectedTripDetails.id, newStatus);
      
      // Update state lokal agar UI berubah instan
      setSelectedTripDetails({ ...selectedTripDetails, status: newStatus });
      await loadInitialData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal memperbarui status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTrip = async (id: string) => {
    // Validasi Strict: Cek okupansi manifest sebelum hapus
    const totalBooked = manifestData?.totalPassengers || 0;
    
    if (totalBooked > 0) {
      alert("⚠️ TINDAKAN DITOLAK: Tidak dapat menghapus jadwal yang sudah memiliki penumpang aktif. Harap lakukan pembatalan tiket atau refund terlebih dahulu.");
      return;
    }

    if (confirm("Hapus jadwal perjalanan ini secara permanen? Data yang dihapus tidak dapat dipulihkan.")) {
      try {
        await tripApi.delete(id);
        setSelectedTripDetails(null);
        await loadInitialData();
      } catch (err) {
        alert("Terjadi kesalahan teknis saat menghapus jadwal.");
      }
    }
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

      if (editingTripId) {
        await tripApi.update(editingTripId, payload);
      } else {
        await tripApi.create(payload);
      }
      
      setIsModalOpen(false);
      setEditingTripId(null);
      await loadInitialData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal menyimpan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="p-10 space-y-8 font-sans bg-white min-h-screen text-black">
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #manifest-content, #manifest-content * { visibility: visible; }
          #manifest-content { position: absolute; left: 0; top: 0; width: 100%; border: none !important; padding: 0 !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      <header className="border-b-4 border-black pb-6 print:hidden">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Jadwal & Tiket</h2>
        <div className="flex gap-8 mt-6">
          <button onClick={() => setActiveTab('schedule')} className={`pb-2 text-sm font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'schedule' ? 'border-black text-black' : 'border-transparent text-zinc-400'}`}>Jadwal Trip</button>
          <button onClick={() => setActiveTab('offline')} className={`pb-2 text-sm font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'offline' ? 'border-black text-black' : 'border-transparent text-zinc-400'}`}>Booking Offline (Loket)</button>
        </div>
      </header>

      {activeTab === 'schedule' ? (
        <main className="space-y-6 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 print:hidden">
            <div className="md:col-span-6 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
              <input type="text" placeholder="Cari Rute atau Armada..." className="w-full pl-12 pr-4 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-white transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <div className="md:col-span-3 relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <select className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-black uppercase text-xs appearance-none" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">Semua Status</option>
                <option value="SCHEDULED">Scheduled</option>
                <option value="DEPARTED">Departed</option>
                <option value="ARRIVED">Arrived</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <button onClick={() => { setEditingTripId(null); setIsModalOpen(true); }} className="md:col-span-3 bg-yellow-400 border-4 border-black rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1"><Plus size={20} /> Trip Baru</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className={`${selectedTripDetails ? 'lg:col-span-7' : 'lg:col-span-12'} transition-all duration-500 print:hidden`}>
              <div className="bg-white border-4 border-black rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-[0.2em]">
                    <tr>
                      <th className="p-6">Waktu Berangkat</th>
                      <th className="p-6">Rute Trip</th>
                      <th className="p-6">Armada</th>
                      <th className="p-6 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-4 divide-black/5">
                    {loading ? (
                      <tr><td colSpan={4} className="p-20 text-center font-black animate-pulse text-zinc-300 uppercase italic">Sinkronisasi Jadwal...</td></tr>
                    ) : filteredAndSortedTrips.map((trip) => (
                      <tr key={trip.id} onClick={() => handleViewDetails(trip)} className={`cursor-pointer transition-all ${selectedTripDetails?.id === trip.id ? 'bg-yellow-100' : 'hover:bg-yellow-50/50'}`}>
                        <td className="p-6 font-black text-xs uppercase" suppressHydrationWarning>
                          {format(new Date(trip.departureTime), 'dd MMM yyyy')} 
                          <span className="block text-[10px] text-zinc-400 font-bold">{format(new Date(trip.departureTime), 'HH:mm')} WIB</span>
                        </td>
                        <td className="p-6">
                          <div className="flex items-center gap-2 font-black uppercase italic text-xs">
                            {trip.originTerminal?.cityName?.split(' ')[1]} 
                            <ArrowRight size={12} className="text-yellow-500" strokeWidth={3}/> 
                            {trip.destinationTerminal?.cityName?.split(' ')[1]}
                          </div>
                          <p className="text-[8px] font-bold text-zinc-400 uppercase truncate w-40 tracking-tighter mt-1">{trip.originTerminal?.name}</p>
                        </td>
                        <td className="p-6 font-black uppercase text-xs">
                          {trip.bus?.name}
                          <span className="block text-[8px] text-zinc-400 tracking-widest">{trip.bus?.busType?.name}</span>
                        </td>
                        <td className="p-6 text-center">
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-black border-2 border-black uppercase ${
                            trip.status === 'SCHEDULED' ? 'bg-emerald-400' : 
                            trip.status === 'DEPARTED' ? 'bg-blue-400' : 
                            trip.status === 'CANCELLED' ? 'bg-red-500 text-white' : 'bg-zinc-200'
                          }`}>
                            {trip.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedTripDetails && (
              <aside id="manifest-content" className="lg:col-span-5 space-y-6 animate-in slide-in-from-right duration-300">
                <div className="bg-white border-4 border-black p-8 rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] sticky top-10">
                  <div className="flex justify-between items-start mb-6 no-print">
                    <h3 className="text-2xl font-black uppercase italic tracking-tighter">Detail & Manifes</h3>
                    <button onClick={() => setSelectedTripDetails(null)} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-black"><X size={18}/></button>
                  </div>

                  {manifestLoading ? (
                    <div className="py-20 text-center animate-pulse font-black text-zinc-300 uppercase">Memuat Data...</div>
                  ) : (
                    <div className="space-y-6">
                      {/* STATUS CONTROL SECTION */}
                      <div className="bg-zinc-50 border-4 border-black p-5 rounded-3xl no-print">
                        <p className="text-[10px] font-black uppercase text-zinc-400 mb-3 flex items-center gap-2"><RefreshCcw size={12}/> Kontrol Status Perjalanan</p>
                        <div className="grid grid-cols-2 gap-2">
                          {['SCHEDULED', 'DEPARTED', 'ARRIVED', 'CANCELLED'].map((s) => (
                            <button 
                              key={s} 
                              onClick={() => handleUpdateStatus(s)}
                              disabled={isSubmitting || selectedTripDetails.status === s}
                              className={`py-2 rounded-xl text-[9px] font-black uppercase border-2 border-black transition-all ${
                                selectedTripDetails.status === s ? 'bg-black text-white' : 'bg-white hover:bg-yellow-400'
                              } disabled:opacity-50`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* TRIP INFORMATION CARD */}
                      <div className="p-6 bg-zinc-900 text-white rounded-3xl border-2 border-black space-y-5">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xl font-black uppercase italic leading-none">{selectedTripDetails.bus?.name}</h4>
                          <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-[10px] font-black uppercase italic">{selectedTripDetails.status}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4" suppressHydrationWarning>
                          <div>
                            <p className="text-[8px] font-black uppercase text-zinc-500">Tanggal Trip</p>
                            <p className="text-xs font-black uppercase">{format(new Date(selectedTripDetails.departureTime), 'dd MMMM yyyy')}</p>
                          </div>
                          <div>
                            <p className="text-[8px] font-black uppercase text-zinc-500">Okupansi</p>
                            <p className="text-sm font-black text-yellow-400 italic tracking-tighter">{manifestData?.totalPassengers || 0} / {selectedTripDetails.bus?.capacity} Penumpang</p>
                          </div>
                        </div>

                        <div className="space-y-3 border-t border-white/10 pt-4">
                          <div className="flex gap-3">
                            <MapPin size={14} className="text-yellow-400 mt-1" />
                            <div>
                              <p className="text-[8px] font-black uppercase text-zinc-500">Dari</p>
                              <p className="text-xs font-bold leading-tight uppercase">{selectedTripDetails.originTerminal?.name} ({selectedTripDetails.originTerminal?.cityName})</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="w-3.5 flex justify-center"><ArrowRight size={14} className="text-yellow-400" /></div>
                            <div>
                              <p className="text-[8px] font-black uppercase text-zinc-500">Tujuan</p>
                              <p className="text-xs font-bold leading-tight uppercase">{selectedTripDetails.destinationTerminal?.name} ({selectedTripDetails.destinationTerminal?.cityName})</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* PASSENGER LIST */}
                      <div className="space-y-3">
                        <p className="text-[10px] font-black uppercase border-b-2 border-black pb-1">Daftar Penumpang Manifes</p>
                        <div className="max-h-52 overflow-y-auto space-y-2 pr-2 custom-scrollbar print:max-h-none">
                          {manifestData?.passengerManifest?.map((p: any, idx: number) => (
                            <div key={idx} className="p-4 bg-zinc-50 border-2 border-black rounded-xl flex justify-between items-center group">
                              <div>
                                <p className="text-[10px] font-black uppercase">{p.passengerName || "Offline Customer"}</p>
                                <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Code: {p.bookingCode}</p>
                              </div>
                              <div className="w-10 h-10 bg-yellow-400 border-2 border-black rounded-lg flex items-center justify-center font-black text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                                {p.seatNumber}
                              </div>
                            </div>
                          ))}
                          {(!manifestData?.passengerManifest || manifestData.passengerManifest.length === 0) && (
                            <p className="text-center py-10 text-[10px] font-bold text-zinc-300 italic uppercase">Belum ada manifest terdaftar</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 no-print">
                        <button 
                          onClick={() => handleDeleteTrip(selectedTripDetails.id)} 
                          className="py-4 border-4 border-black rounded-2xl font-black uppercase italic text-[10px] hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2 active:translate-y-1"
                        >
                          <Trash2 size={16}/> Hapus Trip
                        </button>
                        <button onClick={() => window.print()} className="py-4 bg-black text-white rounded-2xl font-black uppercase italic text-[10px] shadow-[4px_4px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all flex items-center justify-center gap-2 active:translate-y-1">
                          <Printer size={16}/> Cetak Manifes
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </main>
      ) : (
        <section className="flex items-center justify-center h-96 bg-zinc-50 border-4 border-black border-dashed rounded-4xl print:hidden">
           <div className="text-center space-y-4">
              <Ticket size={48} className="mx-auto text-zinc-200" />
              <p className="font-black uppercase italic text-zinc-300 text-2xl tracking-[0.5em]">POS System Ready</p>
           </div>
        </section>
      )}

      {/* MODAL FORM (Create & Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/95 z-200 flex items-center justify-center p-6 overflow-y-auto print:hidden font-sans text-black">
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-4xl shadow-[30px_30px_0px_0px_rgba(0,0,0,0.5)] my-auto overflow-hidden animate-in zoom-in duration-300">
            <header className="bg-yellow-400 p-8 border-b-4 border-black flex justify-between items-center font-black italic uppercase">
              <h3 className="text-3xl tracking-tighter underline decoration-black decoration-4">{editingTripId ? 'Edit Jadwal Perjalanan' : 'Trip Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white hover:rotate-90 transition-all"><X size={20}/></button>
            </header>
            <form onSubmit={handleSaveTrip} className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8 text-black">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Armada & Rute</label>
                <select required className="w-full p-4 border-2 border-black rounded-xl font-bold bg-zinc-50 outline-none text-black" value={formData.busId} onChange={e => setFormData({...formData, busId: e.target.value})}>
                  <option value="">Pilih Armada</option>
                  {buses.map(b => <option key={b.id} value={b.id}>{b.name} ({b.busType?.name})</option>)}
                </select>
                <select required className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50 outline-none text-black" value={formData.originTerminalId} onChange={e => setFormData({...formData, originTerminalId: e.target.value})}>
                  <option value="">Terminal Asal</option>
                  {terminals.map(t => <option key={t.id} value={t.id}>{t.name} ({t.cityName})</option>)}
                </select>
                <select required className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50 outline-none text-black" value={formData.destinationTerminalId} onChange={e => setFormData({...formData, destinationTerminalId: e.target.value})}>
                  <option value="">Terminal Tujuan</option>
                  {terminals.map(t => <option key={t.id} value={t.id}>{t.name} ({t.cityName})</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Waktu & Harga</label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[8px] font-black text-zinc-500 ml-1 uppercase leading-none tracking-widest">Pukul Berangkat</p>
                    <input required type="datetime-local" className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50 text-black" value={formData.departureTime} onChange={e => setFormData({...formData, departureTime: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[8px] font-black text-zinc-500 ml-1 uppercase leading-none tracking-widest">Estimasi Tiba</p>
                    <input required type="datetime-local" className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs bg-zinc-50 text-black" value={formData.arrivalTime} onChange={e => setFormData({...formData, arrivalTime: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-zinc-500 ml-1 uppercase leading-none tracking-widest">Harga Dasar Tiket (IDR)</p>
                  <input required type="number" className="w-full p-4 bg-zinc-950 text-yellow-400 border-2 border-black rounded-xl font-black text-2xl outline-none" value={formData.basePrice} onChange={e => setFormData({...formData, basePrice: parseInt(e.target.value)})} placeholder="150000" />
                </div>
              </div>
              <div className="md:col-span-2 flex justify-end gap-4 border-t-4 border-zinc-100 pt-8">
                <button type="button" onClick={() => setIsModalOpen(false)} className="font-black uppercase text-xs text-zinc-400 hover:text-black transition-all">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-black text-white px-12 py-5 rounded-3xl font-black uppercase italic border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:scale-95 transition-all flex items-center gap-3">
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