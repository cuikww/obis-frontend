"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { superAdminTripApi } from '@/features/admin-super/services/tripApi';
import { superAdminAssetApi } from '@/features/admin-super/services/assetApi';
import { poApi } from '@/features/admin-super/services/poApi';
import { Trip, PoBus, Bus, Terminal } from '@/features/admin-super/types';
import { useSuperAdminStore } from '@/features/admin-super/store/useSuperAdminStore';
import { 
  Plus, Search, Loader2, ArrowRight, Eye, Globe, Edit2,
  Building2, ChevronDown, Users, Calendar, Filter, Trash2, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { format, isToday } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import AlertModal from '@/components/ui/AlertModal';

export default function SuperAdminTripsPage() {
  const { activePoId, setActivePoId } = useSuperAdminStore();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [pos, setPos] = useState<PoBus[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formBuses, setFormBuses] = useState<Bus[]>([]);
  const [formTerminals, setFormTerminals] = useState<Terminal[]>([]);
  const [formData, setFormData] = useState({
    poBusId: "", busId: "", originTerminalId: "", destinationTerminalId: "",
    departureTime: "", arrivalTime: "", basePrice: 0
  });

  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  useEffect(() => {
    poApi.getAllPOs().then(setPos).catch(console.error);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadTrips(), 400);
    return () => clearTimeout(timer);
  }, [activePoId, searchQuery, statusFilter, startDate, endDate, currentPage]);

  // Load Bus & Terminal untuk modal form
  useEffect(() => {
    if (formData.poBusId) {
      Promise.all([
        superAdminAssetApi.getBuses(formData.poBusId),
        superAdminAssetApi.getTerminals(formData.poBusId)
      ]).then(([buses, terms]) => {
        setFormBuses(buses);
        setFormTerminals(terms);
      });
    }
  }, [formData.poBusId]);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const res = await superAdminTripApi.getTrips({
        poBusId: activePoId,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page: currentPage,
        limit: 10,
        search: searchQuery,
        status: statusFilter
      });
      setTrips(res.data);
      setTotalPages(res.totalPages);
      setTotalItems(res.total);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const openForm = (trip?: Trip) => {
    if (trip) {
      setEditingId(trip.id);
      setFormData({
        poBusId: trip.poBus?.id || "",
        busId: trip.bus?.id || "",
        originTerminalId: trip.originTerminal?.id || "",
        destinationTerminalId: trip.destinationTerminal?.id || "",
        departureTime: format(new Date(trip.departureTime), "yyyy-MM-dd'T'HH:mm"),
        arrivalTime: format(new Date(trip.arrivalTime), "yyyy-MM-dd'T'HH:mm"),
        basePrice: trip.basePrice
      });
    } else {
      setEditingId(null);
      setFormData({
        poBusId: activePoId === 'ALL' ? "" : activePoId,
        busId: "", originTerminalId: "", destinationTerminalId: "",
        departureTime: "", arrivalTime: "", basePrice: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        departureTime: new Date(formData.departureTime).toISOString(),
        arrivalTime: new Date(formData.arrivalTime).toISOString(),
      };
      if (editingId) await superAdminTripApi.updateTrip(editingId, payload);
      else await superAdminTripApi.createTrip(payload);
      
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data trip disimpan', type: 'success' });
      setIsModalOpen(false);
      loadTrips();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Cek kembali input Anda', type: 'error' });
    } finally { setIsSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus jadwal ini?")) return;
    try {
      await superAdminTripApi.deleteTrip(id);
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Trip dihapus', type: 'success' });
      loadTrips();
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Ditolak', message: 'Trip memiliki transaksi aktif', type: 'error' });
    }
  };

  return (
    <div className="space-y-8 font-sans text-black pb-20">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      {/* HEADER */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-4 border-black pb-8">
        <div>
          <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter">Logistik Trip</h1>
          <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest mt-2 flex items-center gap-2">
            <Globe size={14} className="text-yellow-500"/> Monitoring Jadwal Perjalanan Lintas PO
          </p>
        </div>

        <div className="bg-yellow-400 p-4 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-w-[300px]">
          <label className="text-[10px] font-black uppercase tracking-widest mb-2 block">Filter Tampilan PO</label>
          <div className="relative">
            <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full bg-white border-4 border-black rounded-xl px-4 py-3 font-black text-xs uppercase flex items-center justify-between">
              <span className="truncate">{activePoId === 'ALL' ? 'Mode Global (Semua)' : pos.find(p => p.id === activePoId)?.name}</span>
              <ChevronDown size={18} />
            </button>
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border-4 border-black rounded-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] z-50 overflow-hidden">
                <button onClick={() => { setActivePoId('ALL'); setIsDropdownOpen(false); setCurrentPage(1); }} className="w-full px-4 py-3 text-left font-black text-xs uppercase border-b-2 border-black hover:bg-yellow-400 flex items-center gap-2">
                  <Globe size={14}/> Sistem Global
                </button>
                <div className="max-h-48 overflow-y-auto">
                  {pos.map(po => (
                    <button key={po.id} onClick={() => { setActivePoId(po.id); setIsDropdownOpen(false); setCurrentPage(1); }} className="w-full px-4 py-3 text-left font-black text-xs uppercase border-b-2 border-black last:border-0 hover:bg-yellow-400 flex items-center gap-2">
                      <Building2 size={14}/> {po.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* FILTER CONTROL PANEL */}
      <section className="bg-white border-4 border-black p-6 rounded-[2.5rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
        <div className="md:col-span-4 space-y-2">
          <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 flex items-center gap-2"><Calendar size={12}/> Rentang Waktu</label>
          <div className="flex items-center gap-2">
            <input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); setCurrentPage(1); }} className="flex-1 p-3 border-2 border-black rounded-xl font-bold text-xs outline-none focus:bg-yellow-50" />
            <span className="font-black text-[10px]">KE</span>
            <input type="date" value={endDate} onChange={e => { setEndDate(e.target.value); setCurrentPage(1); }} className="flex-1 p-3 border-2 border-black rounded-xl font-bold text-xs outline-none focus:bg-yellow-50" />
          </div>
        </div>

        <div className="md:col-span-3 space-y-2">
          <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 flex items-center gap-2"><Filter size={12}/> Status</label>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="w-full p-3 border-2 border-black rounded-xl font-black text-xs uppercase bg-zinc-50 outline-none cursor-pointer">
            <option value="ALL">Semua Status</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="DEPARTED">Departed</option>
            <option value="ARRIVED">Arrived</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="md:col-span-3 space-y-2">
          <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 flex items-center gap-2"><Search size={12}/> Cari Rute/Armada</label>
          <input type="text" placeholder="Ketik rute..." value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }} className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none focus:bg-zinc-50" />
        </div>

        <button onClick={() => openForm()} className="md:col-span-2 bg-black text-white p-3.5 rounded-xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all border-2 border-black flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-1">
          <Plus size={18}/> Buat Trip
        </button>
      </section>

      {/* DATA TABLE */}
      <div className="bg-white border-4 border-black rounded-[2rem] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-widest">
              <tr>
                <th className="p-6">Keberangkatan</th>
                <th className="p-6">Rute & Operator</th>
                <th className="p-6">Unit Armada</th>
                <th className="p-6 text-center">Status</th>
                <th className="p-6 text-right">Navigasi</th>
              </tr>
            </thead>
            <tbody className="divide-y-4 divide-zinc-100">
              {loading ? (
                <tr><td colSpan={5} className="p-20 text-center font-black animate-pulse text-zinc-300 uppercase italic">Sinkronisasi Database...</td></tr>
              ) : trips.length === 0 ? (
                <tr><td colSpan={5} className="p-20 text-center font-black text-zinc-300 uppercase italic">Tidak ditemukan jadwal.</td></tr>
              ) : trips.map(trip => (
                <tr key={trip.id} className="hover:bg-yellow-50/50 transition-colors">
                  <td className="p-6">
                    {isToday(new Date(trip.departureTime)) && <span className="px-2 py-0.5 bg-red-500 text-white rounded text-[7px] font-black uppercase inline-block mb-1 animate-pulse">Hari Ini</span>}
                    <p className="font-black text-xs uppercase">{format(new Date(trip.departureTime), 'dd MMM yyyy', { locale: localeID })}</p>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">{format(new Date(trip.departureTime), 'HH:mm')} WITA</p>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center gap-2 font-black uppercase italic text-xs">
                      {trip.originTerminal?.cityName?.split(' ')[1] || '-'} <ArrowRight size={12} className="text-yellow-500"/> {trip.destinationTerminal?.cityName?.split(' ')[1] || '-'}
                    </div>
                    <div className="flex items-center gap-1 mt-1.5 text-zinc-500 uppercase font-bold text-[9px] tracking-tighter">
                      <Building2 size={10}/> {trip.poBus?.name}
                    </div>
                  </td>
                  <td className="p-6">
                    <p className="font-black uppercase text-xs truncate w-44">{trip.bus?.name}</p>
                    <p className="text-[9px] text-zinc-400 font-bold uppercase">{trip.bus?.busType?.name || 'Reguler'}</p>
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
                    <Link href={`/admin-super/trips/${trip.id}/manifest`} className="inline-flex items-center gap-2 px-4 py-2 bg-white border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none">
                      <Users size={14} /> Manifes
                    </Link>
                    {/* TOMBOL EDIT DIKEMBALIKAN DI SINI */}
                    <button onClick={() => openForm(trip)} className="p-2.5 bg-white border-2 border-black rounded-xl hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"><Edit2 size={16}/></button>
                    <button onClick={() => handleDelete(trip.id)} className="p-2.5 bg-white border-2 border-black rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAGINATION */}
      {!loading && totalPages > 1 && (
        <footer className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-5 border-4 border-black rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <p className="text-[10px] font-black uppercase text-zinc-400">Database: <span className="text-black">{totalItems}</span> Trip Terdaftar</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 border-2 border-black rounded-lg hover:bg-yellow-400 disabled:opacity-20 transition-colors"><ChevronLeft size={20}/></button>
            <div className="px-6 py-2 bg-zinc-950 text-white border-2 border-black rounded-xl font-black text-xs italic tracking-tighter">Hal {currentPage} / {totalPages}</div>
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 border-2 border-black rounded-lg hover:bg-yellow-400 disabled:opacity-20 transition-colors"><ChevronRight size={20}/></button>
          </div>
        </footer>
      )}

      {/* MODAL TRIP FORM (Untuk Create & Update) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-[2rem] w-full max-w-3xl shadow-[20px_20px_0px_0px_rgba(0,0,0,0.5)] my-auto overflow-hidden animate-in zoom-in">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">{editingId ? 'Edit Jadwal Perjalanan' : 'Registrasi Trip Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white hover:rotate-90 transition-transform"><X size={20} /></button>
            </header>
            <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {!editingId && (
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-400">Pilih PO Penanggung Jawab</label>
                  <select required value={formData.poBusId} onChange={e => setFormData({...formData, poBusId: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-xl font-black text-xs uppercase outline-none focus:bg-white cursor-pointer">
                    <option value="">-- Pilih Mitra PO --</option>
                    {pos.map(po => <option key={po.id} value={po.id}>{po.name}</option>)}
                  </select>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400">Armada Tersedia</label>
                <select required disabled={!formData.poBusId} value={formData.busId} onChange={e => setFormData({...formData, busId: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-xl font-black text-xs outline-none focus:bg-white disabled:opacity-50 cursor-pointer">
                  <option value="">Pilih Bus</option>
                  {formBuses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400">Harga Tiket (IDR)</label>
                <input required type="number" value={formData.basePrice} onChange={e => setFormData({...formData, basePrice: Number(e.target.value)})} className="w-full p-4 bg-zinc-950 text-yellow-400 border-4 border-black rounded-xl font-black text-xl outline-none" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400">Titik Keberangkatan</label>
                <select required disabled={!formData.poBusId} value={formData.originTerminalId} onChange={e => setFormData({...formData, originTerminalId: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-xl font-bold text-xs outline-none focus:bg-white disabled:opacity-50">
                  <option value="">Pilih Asal</option>
                  {formTerminals.map(t => <option key={t.id} value={t.id}>{t.name} ({t.cityName})</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400">Destinasi Akhir</label>
                <select required disabled={!formData.poBusId} value={formData.destinationTerminalId} onChange={e => setFormData({...formData, destinationTerminalId: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-xl font-bold text-xs outline-none focus:bg-white disabled:opacity-50">
                  <option value="">Pilih Tujuan</option>
                  {formTerminals.map(t => <option key={t.id} value={t.id}>{t.name} ({t.cityName})</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400">Waktu Berangkat</label>
                <input required type="datetime-local" value={formData.departureTime} onChange={e => setFormData({...formData, departureTime: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-xl font-bold text-sm outline-none focus:bg-white" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400">Estimasi Tiba</label>
                <input required type="datetime-local" value={formData.arrivalTime} onChange={e => setFormData({...formData, arrivalTime: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-xl font-bold text-sm outline-none focus:bg-white" />
              </div>

              <div className="md:col-span-2 flex justify-end gap-4 pt-4 border-t-4 border-zinc-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 font-black uppercase text-xs text-zinc-400">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-black text-white px-12 py-4 rounded-2xl font-black uppercase italic border-4 border-black shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:bg-yellow-400 hover:text-black transition-all">
                  {isSubmitting ? <Loader2 className="animate-spin mx-auto" /> : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}