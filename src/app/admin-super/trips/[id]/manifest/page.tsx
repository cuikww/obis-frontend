"use client";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { superAdminTripApi } from '@/features/admin-super/services/tripApi';
import { Trip } from '@/features/admin-super/types';
import { ArrowLeft, Loader2, RefreshCcw, MapPin, ArrowRight, Printer, Users, CheckCircle2, MapPinned, Navigation } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import AlertModal from '@/components/ui/AlertModal';

export default function SuperAdminManifestPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [manifestData, setManifestData] = useState<any>(null);
  const [tripDetail, setTripDetail] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [manifest, res] = await Promise.all([
        superAdminTripApi.getManifest(id as string),
        superAdminTripApi.getTrips({ page: 1, limit: 1000 }) 
      ]);
      setManifestData(manifest);
      
      // FIX: Menggunakan res.data karena super admin API biasanya menggunakan wrapper pagination
      const tripsArray = Array.isArray(res) ? res : (res.data || []);
      const found = tripsArray.find((t: Trip) => t.id === id);
      setTripDetail(found || null);
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Error', message: 'Gagal memuat manifes', type: 'error' });
    } finally { setLoading(false); }
  };

  const handleUpdateStatus = async (s: string) => {
    try {
      setIsUpdating(true);
      await superAdminTripApi.updateStatus(id as string, s);
      setAlertConfig({ isOpen: true, title: 'Sukses', message: 'Status diperbarui', type: 'success' });
      loadData();
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal merubah status', type: 'error' });
    } finally { setIsUpdating(false); }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-yellow-500" size={48} />
      <p className="font-black uppercase italic text-zinc-400 animate-pulse tracking-widest">Menyusun Manifes...</p>
    </div>
  );

  if (!tripDetail) return <div className="p-20 text-center font-black uppercase text-zinc-300">Data Trip Tidak Ditemukan.</div>;

  const passengers = manifestData?.passengerManifest || manifestData?.passengers || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto pb-20 p-4 md:p-10 font-sans text-black">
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
        <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase text-zinc-500 hover:text-black transition-colors">
          <ArrowLeft size={16} /> Kembali
        </button>
        <button onClick={() => window.print()} className="bg-black text-white px-6 py-3 rounded-xl font-black uppercase italic flex items-center gap-2 hover:bg-yellow-400 hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1">
          <Printer size={18} /> Cetak
        </button>
      </div>

      <div id="manifest-print" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* INFO TRIP */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-zinc-950 text-white p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
             <CheckCircle2 size={120} className="absolute -bottom-4 -right-4 opacity-5 text-white" />
             <div className="flex justify-between items-start mb-8">
                <span className="bg-yellow-400 text-black px-4 py-1.5 rounded-xl text-[10px] font-black uppercase italic border-2 border-black">{tripDetail.status}</span>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{tripDetail.poBus?.name}</p>
             </div>
             <h2 className="text-4xl font-black uppercase italic leading-none mb-8 underline decoration-yellow-400 decoration-4 underline-offset-8">{tripDetail.bus?.name}</h2>
             <div className="space-y-6 border-t-2 border-white/10 pt-8">
                <div className="flex items-start gap-4">
                  <MapPin className="text-yellow-400 shrink-0 mt-1" size={20} />
                  <div>
                    <p className="text-[10px] font-black text-zinc-500 uppercase">Keberangkatan</p>
                    <p className="font-bold text-sm uppercase">{tripDetail.originTerminal?.name}</p>
                    <p className="text-xs text-yellow-400 font-black mt-1 uppercase">{format(new Date(tripDetail.departureTime), 'dd MMM yyyy | HH:mm')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <ArrowRight className="text-zinc-600 shrink-0 mt-1" size={20} />
                  <div>
                    <p className="text-[10px] font-black text-zinc-500 uppercase">Tujuan Akhir</p>
                    <p className="font-bold text-sm uppercase">{tripDetail.destinationTerminal?.name}</p>
                  </div>
                </div>
             </div>
          </div>
        </div>

        {/* PASSENGER LIST DENGAN NOTES */}
        <div className="lg:col-span-7 bg-white border-4 border-black p-8 rounded-[2.5rem] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-center border-b-4 border-black pb-6 mb-8">
            <h3 className="text-2xl font-black uppercase italic flex items-center gap-3"><Users size={28}/> Manifes</h3>
            <div className="bg-black text-white px-4 py-2 rounded-xl font-black text-sm italic">{passengers.length} SEAT</div>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-3 custom-scrollbar print:max-h-none">
            {passengers.length === 0 ? (
              <div className="py-20 text-center font-black uppercase text-zinc-300 border-4 border-dashed border-zinc-100 rounded-3xl italic">Kosong</div>
            ) : (
              passengers.map((p: any, idx: number) => (
                <div key={idx} className="flex flex-col p-5 bg-zinc-50 border-2 border-black rounded-[1.5rem] hover:bg-yellow-50 transition-colors group">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="font-black text-sm uppercase group-hover:text-black">{p.passengerName || 'Walk-in'}</p>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">#{p.bookingCode} | {p.contactPhone}</p>
                    </div>
                    <div className="w-12 h-12 bg-yellow-400 border-2 border-black rounded-2xl flex items-center justify-center font-black text-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      {p.seatNumber}
                    </div>
                  </div>

                  {/* 🔴 SEKSI NOTES JEMPUT/TURUN 🔴 */}
                  {(p.pickupPoint || p.dropoffPoint) && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 border-t-2 border-dashed border-zinc-200 pt-4">
                      <div className="bg-blue-50 p-3 rounded-xl border-2 border-blue-200">
                        <p className="text-[8px] font-black text-blue-400 uppercase flex items-center gap-1 mb-1"><MapPinned size={10}/> Titik Jemput</p>
                        <p className="text-[10px] font-black text-blue-700 leading-tight uppercase italic">{p.pickupPoint || 'Terminal Asal'}</p>
                      </div>
                      <div className="bg-red-50 p-3 rounded-xl border-2 border-red-200">
                        <p className="text-[8px] font-black text-red-400 uppercase flex items-center gap-1 mb-1"><Navigation size={10}/> Titik Turun</p>
                        <p className="text-[10px] font-black text-red-700 leading-tight uppercase italic">{p.dropoffPoint || 'Terminal Tujuan'}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}