"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { tripApi } from '@/features/admin-po/services/tripApi';
import { bookingApi } from '@/features/admin-po/services/bookingApi';
import { 
  ArrowLeft, Loader2, RefreshCcw, MapPin, ArrowRight, 
  Printer, Users, CheckCircle2, Edit2, Trash2, X, MapPinned, Navigation, Tag, Phone
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import AlertModal from '@/components/ui/AlertModal';

export default function PoManifestPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [manifestData, setManifestData] = useState<any>(null);
  const [tripDetail, setTripDetail] = useState<any>(null); 
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  // Modal Edit Tiket
  const [editTicketModal, setEditTicketModal] = useState<{isOpen: boolean, data: any}>({ isOpen: false, data: null });
  const [ticketEditForm, setTicketEditForm] = useState({ passengerName: '', seatNumber: '' });

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [manifest, resTrips] = await Promise.all([
        tripApi.getManifest(id as string),
        tripApi.getAdminTrips() 
      ]);

      setManifestData(manifest);

      const tripsArray = Array.isArray(resTrips) ? resTrips : [];
      const found = tripsArray.find((t: any) => t.id === id);

      if (found) {
        setTripDetail(found);
      } else if (manifest.tripInfo) {
        setTripDetail({
          ...manifest.tripInfo,
          departureTime: manifest.tripInfo.departure,
          bus: { name: manifest.tripInfo.bus },
          originTerminal: { name: manifest.tripInfo.origin },
          destinationTerminal: { name: manifest.tripInfo.destination },
          status: 'LOADED' 
        });
      }
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Error', message: 'Gagal memuat manifes', type: 'error' });
    } finally { setLoading(false); }
  };

  const handleUpdateStatus = async (s: string) => {
    try {
      setIsUpdating(true);
      await tripApi.updateStatus(id as string, s);
      setAlertConfig({ isOpen: true, title: 'Sukses', message: 'Operasional Diperbarui', type: 'success' });
      loadData();
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal merubah status', type: 'error' });
    } finally { setIsUpdating(false); }
  };

  // FIX: Fungsi ini harus ada di dalam komponen sebelum return
  const openEditTicket = (passenger: any) => {
    setTicketEditForm({ passengerName: passenger.passengerName, seatNumber: passenger.seatNumber });
    setEditTicketModal({ isOpen: true, data: passenger });
  };

  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await bookingApi.updateOfflineTicket(editTicketModal.data.ticketId, ticketEditForm);
      setEditTicketModal({ isOpen: false, data: null });
      loadData();
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data tiket diupdate', type: 'success' });
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terjadi kesalahan.', type: 'error' });
    } finally { setIsUpdating(false); }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-white">
      <Loader2 className="animate-spin text-yellow-500" size={48} />
      <p className="font-black uppercase italic text-zinc-400 animate-pulse tracking-widest">Sinkronisasi Manifes PO...</p>
    </div>
  );

  if (!tripDetail || !manifestData) return <div className="p-20 text-center font-black uppercase text-zinc-300 italic">Data Trip Tidak Ditemukan.</div>;

  const passengers = manifestData.passengerManifest || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto pb-20 font-sans text-black p-4 md:p-10">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #manifest-print, #manifest-print * { visibility: visible; }
          #manifest-print { position: absolute; left: 0; top: 0; width: 100%; border: none !important; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex justify-between items-center no-print">
        <button onClick={() => router.push('/admin-po/tickets')} className="flex items-center gap-2 text-[10px] font-black uppercase text-zinc-500 hover:text-black">
          <ArrowLeft size={16} /> Kembali
        </button>
        <button onClick={() => window.print()} className="bg-black text-white px-6 py-3 rounded-xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-yellow-400 hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <Printer size={18} /> Cetak Manifes
        </button>
      </div>

      <div id="manifest-print" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-zinc-950 text-white p-8 rounded-4xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
             <CheckCircle2 size={120} className="absolute -bottom-4 -right-4 opacity-5 text-white" />
             <div className="flex justify-between items-start mb-8">
                <span className="bg-yellow-400 text-black px-4 py-1.5 rounded-xl text-[10px] font-black uppercase italic border-2 border-black">{tripDetail.status}</span>
             </div>
             <h2 className="text-4xl font-black uppercase italic leading-none mb-8 underline decoration-yellow-400 decoration-4 underline-offset-8">
                {tripDetail.bus?.name || tripDetail.bus}
             </h2>
             <div className="space-y-6 border-t-2 border-white/10 pt-8">
                <div className="flex items-start gap-4">
                  <MapPin className="text-yellow-400 shrink-0 mt-1" size={20} />
                  <div>
                    <p className="text-[10px] font-black text-zinc-500 uppercase">Titik Keberangkatan</p>
                    <p className="font-bold text-sm uppercase">{tripDetail.originTerminal?.name || tripDetail.origin}</p>
                    <p className="text-xs text-yellow-400 font-black mt-1 uppercase" suppressHydrationWarning>
                        {format(new Date(tripDetail.departureTime), 'dd MMM yyyy | HH:mm', { locale: localeID })} WITA
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <ArrowRight className="text-zinc-600 shrink-0 mt-1" size={20} />
                  <div>
                    <p className="text-[10px] font-black text-zinc-500 uppercase">Tujuan Akhir</p>
                    <p className="font-bold text-sm uppercase">{tripDetail.destinationTerminal?.name || tripDetail.destination}</p>
                  </div>
                </div>
             </div>
          </div>

          <div className="bg-white border-4 border-black p-6 rounded-4xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] no-print">
            <h4 className="font-black text-[10px] uppercase mb-4 flex items-center gap-2 border-b-2 border-zinc-100 pb-3"><RefreshCcw size={14}/> Status Perjalanan</h4>
            <div className="grid grid-cols-2 gap-3">
              {['SCHEDULED', 'DEPARTED', 'ARRIVED', 'CANCELLED'].map(s => (
                <button 
                  key={s} onClick={() => handleUpdateStatus(s)} 
                  disabled={isUpdating || tripDetail.status === s} 
                  className={`py-3 rounded-xl text-[9px] font-black uppercase border-2 border-black transition-all ${tripDetail.status === s ? 'bg-black text-white' : 'bg-white hover:bg-yellow-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border-4 border-black p-8 rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-center border-b-4 border-black pb-6 mb-8">
            <h3 className="text-2xl font-black uppercase italic flex items-center gap-3"><Users size={28}/> Manifes Penumpang</h3>
            <div className="bg-black text-white px-4 py-2 rounded-xl font-black text-sm italic">{manifestData.totalPassengers} TERISI</div>
          </div>

          <div className="space-y-4 max-h-150 overflow-y-auto pr-3 custom-scrollbar print:max-h-none">
            {passengers.length === 0 ? (
              <div className="py-20 text-center font-black uppercase text-zinc-300 border-4 border-dashed border-zinc-100 rounded-3xl">Manifes Kosong</div>
            ) : (
              passengers.map((p: any, idx: number) => (
                <div key={idx} className="flex flex-col p-5 bg-zinc-50 border-2 border-black rounded-3xl hover:bg-yellow-50 transition-colors group">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="font-black text-sm uppercase group-hover:text-black">{p.passengerName}</p>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">#{p.bookingCode} | {p.contactPhone}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="hidden group-hover:flex items-center gap-1 no-print">
                        {/* PEMANGGILAN openEditTicket DISINI */}
                        <button onClick={() => openEditTicket(p)} className="p-2 bg-white border-2 border-black rounded-lg text-blue-600 hover:bg-zinc-900 hover:text-white transition-all"><Edit2 size={12}/></button>
                      </div>
                      <div className="w-14 h-14 bg-yellow-400 border-2 border-black rounded-2xl flex items-center justify-center font-black text-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                        {p.seatNumber}
                      </div>
                    </div>
                  </div>

                  {(p.pickupPoint || p.dropoffPoint) && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 border-t-2 border-dashed border-zinc-200 pt-4">
                      <div className="bg-blue-50 p-3 rounded-xl border-2 border-blue-200">
                        <p className="text-[8px] font-black text-blue-400 uppercase flex items-center gap-1 mb-1"><MapPinned size={10}/> Penjemputan Khusus</p>
                        <p className="text-[10px] font-black text-blue-700 leading-tight uppercase italic">{p.pickupPoint || 'Sesuai Terminal'}</p>
                      </div>
                      <div className="bg-red-50 p-3 rounded-xl border-2 border-red-200">
                        <p className="text-[8px] font-black text-red-400 uppercase flex items-center gap-1 mb-1"><Navigation size={10}/> Penurunan Khusus</p>
                        <p className="text-[10px] font-black text-red-700 leading-tight uppercase italic">{p.dropoffPoint || 'Sesuai Terminal'}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* MODAL EDIT TIKET */}
      {editTicketModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 z-300 flex items-center justify-center p-6 no-print">
          <div className="bg-white border-4 border-black rounded-3xl w-full max-w-md p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-6 border-b-4 border-black pb-2">Ubah Data Tiket</h3>
            <form onSubmit={handleUpdateTicket} className="space-y-4">
               <div>
                  <label className="text-[10px] font-black uppercase text-zinc-500">Nama Penumpang</label>
                  <input required type="text" value={ticketEditForm.passengerName} onChange={e => setTicketEditForm({...ticketEditForm, passengerName: e.target.value})} className="w-full mt-1 p-4 border-2 border-black rounded-xl font-bold outline-none bg-zinc-50 focus:bg-white"/>
               </div>
               <div>
                  <label className="text-[10px] font-black uppercase text-zinc-500">Nomor Kursi</label>
                  <input required type="text" value={ticketEditForm.seatNumber} onChange={e => setTicketEditForm({...ticketEditForm, seatNumber: e.target.value.toUpperCase()})} className="w-full mt-1 p-4 border-2 border-black rounded-xl font-black text-blue-600 outline-none bg-zinc-50 focus:bg-white"/>
               </div>
               <div className="flex justify-end gap-4 pt-6 border-t-2 border-zinc-100">
                 <button type="button" onClick={() => setEditTicketModal({isOpen: false, data: null})} className="font-bold text-xs uppercase text-zinc-400">Batal</button>
                 <button type="submit" disabled={isUpdating} className="bg-black text-white px-6 py-3 rounded-xl font-black uppercase hover:bg-yellow-400 hover:text-black transition-all">
                   {isUpdating ? <Loader2 className="animate-spin" size={16} /> : 'Simpan'}
                 </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}