"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { reportApi } from '@/features/admin-po/services/reportApi';
import { Calendar, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns'; 
import { id } from 'date-fns/locale';
import { formatRupiahCompact } from '@/lib/format';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// --- KOMPONEN KUSTOM UNTUK TOOLTIP NEO-BRUTALISM ---
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
        <p className="font-black uppercase mb-2 border-b-2 border-zinc-200 pb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-xs font-bold" style={{ color: entry.color }}>
            {entry.name}: {entry.name === 'Pendapatan' ? `Rp ${entry.value.toLocaleString('id-ID')}` : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function PODashboard() {
  const { user } = useAuthStore();
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // ✅ SINKRONISASI: Ambil data khusus bulan berjalan
        const startOfMonth = format(new Date(), 'yyyy-MM-01');
        const today = format(new Date(), 'yyyy-MM-dd');
        const endDateTime = `${today}T23:59:59.999Z`;

        const data = await reportApi.getPoReport({
          startDate: startOfMonth,
          endDate: endDateTime
        });
        
        setReportData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // --- STATISTIK RINGKASAN ---
  const stats = useMemo(() => {
    const revenue = reportData.reduce((sum, t) => {
      if (t.status === 'SUCCESS' || t.status === 'COMPLETED') {
        return sum + Number(t.totalAmount || 0);
      } 
      else if (t.status === 'REFUNDED' || (t.status === 'CANCELLED' && t.refundReason && !t.refundRejectionReason)) {
        const penalty = t.refundPenaltyAmount ? Number(t.refundPenaltyAmount) : Number(t.totalAmount) * 0.25;
        return sum + penalty;
      }
      return sum;
    }, 0);

    const successTx = reportData.filter(t => t.status === 'SUCCESS' || t.status === 'COMPLETED');
    const tickets = successTx.reduce((sum, t) => sum + (t.tickets?.length || 0), 0);
    
    return [
      { title: "Total Pendapatan", value: `Rp ${revenue.toLocaleString('id-ID')}`, detail: "Bulan Ini", color: "bg-black text-white", trend: "text-green-400" },
      { title: "Tiket Terjual Aktif", value: tickets.toString(), detail: "Bulan Ini", color: "bg-white text-black", trend: "text-zinc-500" },
      { title: "Total Aktivitas", value: reportData.length.toString(), detail: "Bulan Ini", color: "bg-white text-black", trend: "text-yellow-600" },
    ];
  }, [reportData]);

  // --- DATA UNTUK GRAFIK (CHART) ---
  const chartData = useMemo(() => {
    if (!reportData || reportData.length === 0) return [];

    // Urutkan data berdasarkan tanggal (dari yang paling lama ke terbaru)
    const sortedData = [...reportData].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    // Kelompokkan pendapatan berdasarkan Hari (tanggal)
    const grouped = sortedData.reduce((acc: any, curr: any) => {
      const dateStr = format(parseISO(curr.createdAt), 'dd MMM', { locale: id });
      
      if (!acc[dateStr]) {
        acc[dateStr] = { date: dateStr, pendapatan: 0, tiket: 0 };
      }

      if (curr.status === 'SUCCESS' || curr.status === 'COMPLETED') {
        acc[dateStr].pendapatan += Number(curr.totalAmount || 0);
        acc[dateStr].tiket += (curr.tickets?.length || 0);
      } else if (curr.status === 'REFUNDED' || (curr.status === 'CANCELLED' && curr.refundReason && !curr.refundRejectionReason)) {
        const penalty = curr.refundPenaltyAmount ? Number(curr.refundPenaltyAmount) : Number(curr.totalAmount) * 0.25;
        acc[dateStr].pendapatan += penalty;
      }

      return acc;
    }, {});

    return Object.values(grouped);
  }, [reportData]);

  if (loading) return <div className="p-20 flex flex-col items-center justify-center font-black animate-pulse uppercase"><Loader2 className="animate-spin mb-4" size={40} /> Memuat Dashboard...</div>;

  return (
    <div className="p-10 space-y-10" suppressHydrationWarning> 
      <header className="border-b-4 border-black pb-8 flex justify-between items-end">
        <div>
          <h2 className="text-5xl font-black uppercase italic tracking-tighter">Ringkasan Bisnis</h2>
          <p className="font-bold text-zinc-400 mt-2 uppercase flex items-center gap-2">
            <Calendar size={16} /> Data Periode: Bulan Ini
          </p>
        </div>
      </header>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className={`p-8 border-4 border-black rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform ${stat.color}`}>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-70 underline decoration-2">{stat.title}</p>
            <h3 className="text-4xl font-black mb-2 tracking-tighter">{stat.value}</h3>
            <p className={`text-xs font-bold uppercase ${stat.trend}`}>{stat.detail}</p>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         
         {/* AREA GRAFIK (CHART) */}
         <div className="lg:col-span-2 border-4 border-black rounded-3xl p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col">
            <div className="mb-6 flex justify-between items-end">
              <div>
                <h4 className="font-black uppercase text-xl italic tracking-tighter">Grafik Pendapatan</h4>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Pergerakan transaksi harian</p>
              </div>
            </div>
            
            <div className="flex-1 min-h-75">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 10, fontWeight: 'bold', fill: '#71717a' }} 
                      axisLine={{ stroke: '#000', strokeWidth: 2 }} 
                      tickLine={false} 
                      dy={10}
                    />
                    <YAxis 
                      tickFormatter={(val) => formatRupiahCompact(Number(val))} 
                      tick={{ fontSize: 10, fontWeight: 'bold', fill: '#71717a' }} 
                      axisLine={false} 
                      tickLine={false} 
                      dx={-10}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fef08a', opacity: 0.4 }} />
                    <Bar 
                      dataKey="pendapatan" 
                      name="Pendapatan" 
                      fill="#000000" 
                      radius={[4, 4, 0, 0]} 
                      barSize={40} 
                      activeBar={{ stroke: '#000', strokeWidth: 2 }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center border-4 border-dashed border-zinc-200 rounded-2xl">
                  <p className="font-black uppercase text-zinc-300 italic tracking-widest">Belum ada data bulan ini</p>
                </div>
              )}
            </div>
         </div>

         {/* AKTIVITAS TERKINI */}
         <div className="border-4 border-black rounded-3xl p-8 bg-yellow-50 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h4 className="font-black uppercase text-xl italic tracking-tighter mb-1">Aktivitas Terkini</h4>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6 border-b-2 border-zinc-200 pb-4">Real-time Feed</p>
            
            <div className="space-y-3 max-h-75 overflow-y-auto custom-scrollbar pr-2">
              {reportData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10).map(tx => {
                const isRefund = tx.status === 'REFUNDED' || (tx.status === 'CANCELLED' && tx.refundReason);
                return (
                <div key={tx.id} className="bg-white border-2 border-black p-4 rounded-2xl hover:-translate-y-1 transition-transform shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex justify-between items-start">
                    <p className="font-black uppercase text-xs leading-none">{tx.user?.name || 'Walk-in'}</p>
                    <p className={`text-[9px] font-black uppercase px-2 py-0.5 border border-black rounded-full ${isRefund ? 'bg-blue-400 text-white' : tx.status === 'SUCCESS' ? 'bg-green-400' : 'bg-zinc-200'}`}>
                      {isRefund ? 'REFUND' : tx.status}
                    </p>
                  </div>
                  <p className="font-bold text-[10px] text-zinc-500 mt-2">ID: {tx.bookingCode}</p>
                </div>
              )})}
              
              {reportData.length === 0 && (
                <p className="text-center font-bold text-xs text-zinc-400 italic">Kosong.</p>
              )}
            </div>
         </div>

      </div>
    </div>
  );
}