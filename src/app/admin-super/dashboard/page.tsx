"use client";
import React, { useEffect, useState } from 'react';
import { superAdminReportApi } from '@/features/admin-super/services/superAdminReportApi';
import { Loader2, ArrowUpRight, Activity, AlertCircle, Bus, Users, Ticket, CheckCircle2, Banknote } from 'lucide-react';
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
      <div className="flex h-[80vh] items-center justify-center font-black uppercase italic text-zinc-400">
        <Loader2 className="animate-spin mr-3 text-black" size={28} /> Sinkronisasi Server Pusat...
      </div>
    );
  }

  // Fallback Data
  const stats = data || {
    totalRevenue: 0, totalPo: 0, totalUsers: 0, ticketsSold: 0, newComplaints: 0, recentLogs: [], totalTrips: 0, chartData: []
  };

  const formatCompactCurrency = (num: number) => {
    if (num >= 1e9) return `Rp ${(num / 1e9).toFixed(1)}M`;
    if (num >= 1e6) return `Rp ${(num / 1e6).toFixed(1)}Jt`;
    return `Rp ${num.toLocaleString('id-ID')}`;
  };

  const getLogBadgeColor = (type: string) => {
    switch (type) {
      case 'SYSTEM': return 'bg-blue-200 text-blue-900';
      case 'USER BARU': return 'bg-emerald-300 text-emerald-900';
      case 'MITRA PO': return 'bg-purple-300 text-purple-900';
      default: return 'bg-zinc-200 text-zinc-800';
    }
  };

  return (
    <div className="self-stretch p-6 md:p-10 bg-zinc-50 min-h-screen flex flex-col justify-start items-start gap-8 animate-in fade-in duration-500 text-black">
      
      <div className="self-stretch flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-4 border-black pb-6">
        <div className="flex flex-col justify-start items-start">
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter italic">Statistik Pusat</h1>
          <p className="text-zinc-500 font-bold text-xs md:text-sm uppercase tracking-widest mt-2 flex items-center gap-2">
            <Activity size={16} /> Pantauan Seluruh Operasional LaloBus
          </p>
        </div>
        <div className="bg-white border-4 border-black rounded-2xl px-6 py-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <p className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Akses Kredensial</p>
          <div className="text-black font-black text-sm uppercase flex items-center gap-2 mt-1">
            <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse border border-black"></span>
            SUPER ADMIN
          </div>
        </div>
      </div>

      <div className="self-stretch grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* GMV Card - Rename from Total Revenue */}
        <div className="bg-black text-white p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10"><Banknote size={100} /></div>
          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2" title="Gross Merchandise Value">Perputaran Dana (GMV)</p>
          <h3 className="text-4xl font-black italic tracking-tighter text-yellow-400">{formatCompactCurrency(stats.totalRevenue)}</h3>
          <p className="text-[10px] font-bold text-green-400 mt-4 flex items-center gap-1 uppercase"><CheckCircle2 size={12}/> Uang di dalam sistem</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5"><Bus size={100} /></div>
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total PO Terdaftar</p>
          <h3 className="text-4xl font-black italic tracking-tighter">{stats.totalPo} <span className="text-lg">PO</span></h3>
          <p className="text-[10px] font-bold text-zinc-400 mt-4 uppercase">Rute Aktif: {stats.totalTrips} Trip</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-5"><Users size={100} /></div>
          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total Pengguna</p>
          <h3 className="text-4xl font-black italic tracking-tighter">{stats.totalUsers.toLocaleString('id-ID')}</h3>
          <p className="text-[10px] font-bold text-blue-600 mt-4 flex items-center gap-1 uppercase"><ArrowUpRight size={12}/> Bertumbuh Aktif</p>
        </div>

        <div className="bg-yellow-400 p-8 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10"><Ticket size={100} /></div>
          <p className="text-black/60 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Tiket Terjual Lunas</p>
          <h3 className="text-4xl font-black italic tracking-tighter">{stats.ticketsSold} <span className="text-lg">Pax</span></h3>
          <p className="text-[10px] font-bold text-black/70 mt-4 uppercase">Total Pemesanan: {stats.totalBookings}</p>
        </div>

      </div>

      <div className="self-stretch grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Grafik Penjualan Tiket */}
        <div className="lg:col-span-2 bg-white border-4 border-black rounded-4xl p-8 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] flex flex-col">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">Volume Transaksi</h3>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Total Tiket Terjual per Bulan (6 Bulan)</p>
            </div>
            <div className="bg-black text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-[3px_3px_0px_0px_rgba(250,204,21,1)]">
              Trafik Bulanan
            </div>
          </div>
          
          <div className="flex-1 flex items-end justify-between gap-2 md:gap-4 h-64 mt-auto pt-10 border-b-4 border-black pb-2 relative">
             <div className="absolute w-full top-10 border-t-2 border-dashed border-zinc-200 -z-10"></div>
             <div className="absolute w-full top-1/2 border-t-2 border-dashed border-zinc-200 -z-10"></div>

             {stats.chartData?.map((item: any, idx: number) => (
               <div key={idx} className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
                 {/* FIX: Tooltip menampilkan "X Tiket" */}
                 <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-yellow-400 text-[10px] font-black px-3 py-2 rounded-lg pointer-events-none z-20 shadow-[4px_4px_0px_0px_rgba(250,204,21,1)] whitespace-nowrap">
                   {item.rawValue} Tiket
                 </div>
                 <div 
                   style={{ height: `${Math.max(item.value, 2)}%` }}
                   className="w-full max-w-15 bg-white border-4 border-black rounded-t-xl shadow-[4px_0px_0px_0px_rgba(0,0,0,1)] group-hover:bg-yellow-400 transition-all duration-300 relative overflow-hidden"
                 >
                    <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_5px,#000_5px,#000_10px)]"></div>
                 </div>
                 <span className="text-[10px] font-black uppercase text-zinc-500">{item.label}</span>
               </div>
             ))}
             {(!stats.chartData || stats.chartData.length === 0) && (
               <div className="absolute inset-0 flex items-center justify-center font-bold text-zinc-300 uppercase text-xs">Belum ada data tiket</div>
             )}
          </div>
        </div>

        {/* Log Aktivitas */}
        <div className="bg-white border-4 border-black rounded-4xl p-8 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] flex flex-col h-125">
          <div className="border-b-4 border-black pb-4 mb-6 flex justify-between items-center">
            <h3 className="text-xl font-black uppercase italic">Log Aktivitas</h3>
            {stats.newComplaints > 0 && (
              <span className="bg-red-500 text-white px-2 py-1 rounded-md text-[9px] font-black uppercase flex items-center gap-1 animate-pulse">
                <AlertCircle size={10}/> {stats.newComplaints} Laporan
              </span>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
            {stats.recentLogs && stats.recentLogs.length > 0 ? (
              stats.recentLogs.map((log: any, idx: number) => (
                <div key={idx} className="p-4 bg-zinc-50 border-2 border-black rounded-2xl hover:bg-yellow-50 transition-colors group">
                  <div className="flex justify-between items-center mb-2">
                    <span className={`px-2 py-1 rounded-md text-[8px] border border-black font-black uppercase tracking-widest ${getLogBadgeColor(log.type)}`}>
                      {log.type}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 font-mono">
                      {log.time}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-zinc-700 leading-snug group-hover:text-black">
                    {log.text}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-300 opacity-50">
                <Activity size={40} className="mb-4" />
                <p className="text-xs font-black uppercase">Belum Ada Aktivitas Sistem</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}