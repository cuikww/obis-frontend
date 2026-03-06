"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { reportApi } from '@/features/admin-po/services/reportApi';
import { TrendingUp, Ticket, Bus, Calendar, Loader2, Clock, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns'; // Pastikan ini diimport
import { id } from 'date-fns/locale';

export default function PODashboard() {
  const { user } = useAuthStore();
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await reportApi.getPoReport();
        setReportData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const stats = useMemo(() => {
    const successTx = reportData.filter(t => t.status === 'SUCCESS');
    const revenue = successTx.reduce((sum, t) => sum + Number(t.totalAmount || 0), 0);
    const tickets = successTx.reduce((sum, t) => sum + (t.tickets?.length || 0), 0);
    
    return [
      { title: "Total Pendapatan", value: `Rp ${revenue.toLocaleString('id-ID')}`, detail: "Transaksi Berhasil", color: "bg-black text-white", trend: "text-green-400" },
      { title: "Tiket Terjual", value: tickets.toString(), detail: "Terbit via App/POS", color: "bg-white text-black", trend: "text-zinc-500" },
      { title: "Total Transaksi", value: reportData.length.toString(), detail: "Semua Aktivitas", color: "bg-white text-black", trend: "text-yellow-600" },
    ];
  }, [reportData]);

  if (loading) return <div className="p-20 text-center font-black animate-pulse">MEMUAT DATA...</div>;

  return (
    <div className="p-10 space-y-10" suppressHydrationWarning> 
      {/* Header & Statistik tetap sama seperti sebelumnya, pastikan tidak ada kata 'Form' di dalam JSX */}
      <header className="border-b-4 border-black pb-8 flex justify-between items-end">
        <div>
          <h2 className="text-5xl font-black uppercase italic tracking-tighter">Ringkasan Bisnis</h2>
          <p className="font-bold text-zinc-400 mt-2 uppercase flex items-center gap-2">
            <Calendar size={16} /> {format(new Date(), "eeee, dd MMMM yyyy", { locale: id })}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className={`p-8 border-4 border-black rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${stat.color}`}>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-70 underline decoration-2">{stat.title}</p>
            <h3 className="text-4xl font-black mb-2">{stat.value}</h3>
            <p className={`text-xs font-bold uppercase ${stat.trend}`}>{stat.detail}</p>
          </div>
        ))}
      </div>
      
      {/* Visual Bar & List Aktivitas - Gunakan pemanggilan format() yang benar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 border-4 border-black rounded-3xl p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
            <span className="font-black text-zinc-200 text-2xl italic">CHART AREA</span>
         </div>
         <div className="border-4 border-black rounded-3xl p-8 bg-yellow-50 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="font-black uppercase mb-4">Aktivitas Terkini</h4>
            <div className="space-y-3">
              {reportData.slice(0, 4).map(tx => (
                <div key={tx.id} className="bg-white border-2 border-black p-3 rounded-xl text-[10px]">
                  <p className="font-black uppercase">{tx.user?.name || 'Walk-in'}</p>
                  <p className="font-bold text-zinc-400">{tx.bookingCode}</p>
                </div>
              ))}
            </div>
         </div>
      </div>
    </div>
  );
}