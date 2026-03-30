"use client";
import React, { useEffect, useState } from 'react';
import { superAdminReportApi } from '@/features/admin-super/services/superAdminReportApi';
import { 
  Loader2, ArrowUpRight, Activity, AlertCircle, 
  Bus, Users, Ticket, Banknote, ShieldCheck 
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await superAdminReportApi.getSystemDashboard();
        setData(result);
      } catch (error) {
        console.error("Gagal memuat dashboard Super Admin:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center font-black uppercase italic text-zinc-400 text-sm">
        <Loader2 className="animate-spin mr-3 text-black" size={24} /> Sinkronisasi...
      </div>
    );
  }

  const stats = data || {
    totalRevenue: 0, totalPo: 0, totalUsers: 0, ticketsSold: 0, 
    newComplaints: 0, recentLogs: [], totalTrips: 0, chartData: []
  };

  const formatCompactCurrency = (num: number) => {
    if (num >= 1e9) return `Rp ${(num / 1e9).toFixed(1)}M`;
    if (num >= 1e6) return `Rp ${(num / 1e6).toFixed(1)}Jt`;
    return `Rp ${num.toLocaleString('id-ID')}`;
  };

  const getLogBadgeColor = (type: string) => {
    switch (type) {
      case 'SYSTEM': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'USER BARU': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'MITRA PO': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-zinc-100 text-zinc-800 border-zinc-300';
    }
  };

  return (
    <div className="p-4 md:p-10 bg-zinc-50 min-h-screen flex flex-col gap-6 md:gap-8 animate-in fade-in duration-500 text-black pb-20 md:pb-10">
      
      {/* HEADER RESPONSIF */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b-4 border-black pb-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter italic">Statistik Pusat</h1>
          <p className="text-zinc-500 font-bold text-[10px] md:text-sm uppercase tracking-widest mt-1 flex items-center gap-2">
            <Activity size={14} className="text-yellow-500" /> Pantauan Operasional LaloBus
          </p>
        </div>
        <div className="bg-white border-4 border-black rounded-xl md:rounded-2xl px-4 py-2 md:px-6 md:py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <p className="text-[8px] md:text-[10px] font-black uppercase text-zinc-400 tracking-wider">Akses Terverifikasi</p>
          <div className="text-black font-black text-xs md:text-sm uppercase flex items-center gap-2 mt-0.5">
            <ShieldCheck size={14} className="text-green-500" />
            SUPER ADMIN
          </div>
        </div>
      </div>

      {/* GRID STATS: 1 Kolom di HP, 2 di Tablet, 4 di Desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        {/* GMV Card */}
        <div className="bg-black text-white p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-2 -bottom-2 opacity-10"><Banknote size={80} /></div>
          <p className="text-zinc-400 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-1">GMV Sistem</p>
          <h3 className="text-2xl md:text-4xl font-black italic tracking-tighter text-yellow-400">{formatCompactCurrency(stats.totalRevenue)}</h3>
          <p className="text-[8px] md:text-[9px] font-bold text-green-400 mt-3 flex items-center gap-1 uppercase">Keuangan Aktif</p>
        </div>

        {/* PO Card */}
        <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-2 -bottom-2 opacity-5"><Bus size={80} /></div>
          <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-1">Mitra PO</p>
          <h3 className="text-2xl md:text-4xl font-black italic tracking-tighter">{stats.totalPo} <span className="text-sm md:text-lg">Unit</span></h3>
          <p className="text-[8px] md:text-[9px] font-bold text-zinc-400 mt-3 uppercase">Total Trip: {stats.totalTrips}</p>
        </div>

        {/* Users Card */}
        <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-2 -bottom-2 opacity-5"><Users size={80} /></div>
          <p className="text-zinc-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-1">Total User</p>
          <h3 className="text-2xl md:text-4xl font-black italic tracking-tighter">{stats.totalUsers.toLocaleString('id-ID')}</h3>
          <p className="text-[8px] md:text-[9px] font-bold text-blue-600 mt-3 flex items-center gap-1 uppercase"><ArrowUpRight size={10}/> Tumbuh</p>
        </div>

        {/* Tickets Card */}
        <div className="bg-yellow-400 p-6 md:p-8 rounded-2xl md:rounded-3xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-2 -bottom-2 opacity-10"><Ticket size={80} /></div>
          <p className="text-black/60 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-1">Tiket Terjual</p>
          <h3 className="text-2xl md:text-4xl font-black italic tracking-tighter">{stats.ticketsSold} <span className="text-sm md:text-lg">Pax</span></h3>
          <p className="text-[8px] md:text-[9px] font-bold text-black/70 mt-3 uppercase">Volume Lunas</p>
        </div>
      </div>

      {/* BAGIAN BAWAH: CHART & LOGS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        
        {/* CHART VOLUME */}
        <div className="lg:col-span-2 bg-white border-4 border-black rounded-3xl md:rounded-4xl p-5 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col min-h-[350px]">
          <div className="flex justify-between items-start mb-6 md:mb-8">
            <div>
              <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter leading-tight">Volume Transaksi</h3>
              <p className="text-[9px] md:text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Penjualan 6 Bulan Terakhir</p>
            </div>
            <div className="bg-black text-white px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-[8px] md:text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(250,204,21,1)]">
              Trafik
            </div>
          </div>
          
          {/* Chart Container */}
          <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 h-full mt-auto pt-10 border-b-4 border-black pb-2 relative">
             <div className="absolute w-full top-10 border-t border-dashed border-zinc-100 -z-10"></div>
             <div className="absolute w-full top-1/2 border-t border-dashed border-zinc-100 -z-10"></div>

             {stats.chartData?.map((item: any, idx: number) => (
               <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                 {/* Tooltip on Hover */}
                 <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-yellow-400 text-[8px] font-black px-2 py-1 rounded border border-yellow-400 pointer-events-none z-20 shadow-md whitespace-nowrap">
                   {item.rawValue} Tiket
                 </div>
                 {/* Bar */}
                 <div 
                   style={{ height: `${Math.max(item.value, 4)}%` }}
                   className="w-full max-w-[40px] bg-white border-2 md:border-4 border-black rounded-t-lg md:rounded-t-xl shadow-[2px_0px_0px_0px_rgba(0,0,0,1)] group-hover:bg-yellow-400 transition-all duration-300 relative overflow-hidden"
                 >
                    <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,transparent,transparent_2px,#000_2px,#000_4px)]"></div>
                 </div>
                 {/* Label Bulan */}
                 <span className="text-[8px] md:text-[10px] font-black uppercase text-zinc-500 truncate w-full text-center">{item.label}</span>
               </div>
             ))}
          </div>
        </div>

        {/* LOG AKTIVITAS */}
        <div className="bg-white border-4 border-black rounded-3xl md:rounded-4xl p-5 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col h-[400px] lg:h-auto">
          <div className="border-b-4 border-black pb-4 mb-5 flex justify-between items-center">
            <h3 className="text-lg md:text-xl font-black uppercase italic leading-none">Log Sistem</h3>
            {stats.newComplaints > 0 && (
              <span className="bg-red-500 text-white px-2 py-0.5 rounded border-2 border-black text-[8px] font-black uppercase flex items-center gap-1 animate-pulse shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <AlertCircle size={10}/> {stats.newComplaints} Baru
              </span>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto pr-1 space-y-3 md:space-y-4 custom-scrollbar">
            {stats.recentLogs && stats.recentLogs.length > 0 ? (
              stats.recentLogs.map((log: any, idx: number) => (
                <div key={idx} className="p-3 bg-zinc-50 border-2 border-black rounded-xl hover:bg-yellow-50 transition-colors group">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className={`px-1.5 py-0.5 rounded border-2 font-black text-[7px] md:text-[8px] uppercase tracking-tighter ${getLogBadgeColor(log.type)}`}>
                      {log.type}
                    </span>
                    <span className="text-[8px] md:text-[9px] font-bold text-zinc-400 font-mono">
                      {log.time}
                    </span>
                  </div>
                  <p className="text-[10px] md:text-xs font-bold text-zinc-700 leading-tight group-hover:text-black">
                    {log.text}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-300 opacity-50">
                <Activity size={32} className="mb-2" />
                <p className="text-[9px] font-black uppercase italic">Sunyi Senyap...</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}