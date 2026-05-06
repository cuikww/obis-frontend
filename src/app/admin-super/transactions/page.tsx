"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { superAdminReportApi } from '@/features/admin-super/services/reportApi';
import { poApi } from '@/features/admin-super/services/poApi';
import { useSuperAdminStore } from '@/features/admin-super/store/useSuperAdminStore';
import { Search, Loader2, Calendar, Filter, Globe, Building2, ChevronDown, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import * as XLSX from 'xlsx';

export default function SuperAdminTransactionsPage() {
  const { activePoId, setActivePoId } = useSuperAdminStore();
  const [data, setData] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States untuk Filter & Paginasi
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-01'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isPoDropdownOpen, setIsPoDropdownOpen] = useState(false);

  useEffect(() => {
    poApi.getAllPOs().then(setPos);
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await superAdminReportApi.getAllTransactions({
        page: currentPage,
        limit: 10,
        poBusId: activePoId,
        startDate: `${startDate}T00:00:00.000Z`,
        endDate: `${endDate}T23:59:59.999Z`,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        search: searchQuery || undefined
      });
      setData(res.data);
      setTotalPages(res.totalPages);
      setTotalItems(res.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchTransactions(), 400);
    return () => clearTimeout(timer);
  }, [activePoId, startDate, endDate, statusFilter, searchQuery, currentPage]);

  // Export ke Excel (Mengambil data yang saat ini terlihat di tabel)
  const handleExport = () => {
    const sheetData = data.map(row => ({
      'Tanggal': format(new Date(row.createdAt), 'dd-MM-yyyy HH:mm'),
      'Kode': row.bookingCode,
      'PO Bus': row.trip?.poBus?.name,
      'Customer': row.user?.name || 'Walk-in',
      'Rute': `${row.trip?.originTerminal?.cityName} -> ${row.trip?.destinationTerminal?.cityName}`,
      'Total': row.totalAmount,
      'Status': row.status
    }));
    const ws = XLSX.utils.json_to_sheet(sheetData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
    XLSX.writeFile(wb, `Audit_Transaksi_${activePoId}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-10 font-sans text-black">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER & PO SELECTOR */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-4 border-black pb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">Audit Transaksi</h1>
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-2">Monitoring Finansial Seluruh Mitra PO</p>
          </div>

          <div className="bg-yellow-400 p-4 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-w-[280px]">
            <label className="text-[10px] font-black uppercase mb-2 block">Filter Berdasarkan PO</label>
            <div className="relative">
              <button 
                onClick={() => setIsPoDropdownOpen(!isPoDropdownOpen)}
                className="w-full bg-white border-4 border-black rounded-xl px-4 py-2 font-black text-xs uppercase flex items-center justify-between"
              >
                <span className="truncate">{activePoId === 'ALL' ? 'Semua Operator' : pos.find(p => p.id === activePoId)?.name}</span>
                <ChevronDown size={16} />
              </button>
              {isPoDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border-4 border-black rounded-xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] z-50 overflow-hidden">
                  <button onClick={() => { setActivePoId('ALL'); setIsPoDropdownOpen(false); setCurrentPage(1); }} className="w-full px-4 py-3 text-left font-black text-xs border-b-2 border-black hover:bg-yellow-400 flex items-center gap-2">
                    <Globe size={14}/> Global (Semua)
                  </button>
                  {pos.map(po => (
                    <button key={po.id} onClick={() => { setActivePoId(po.id); setIsPoDropdownOpen(false); setCurrentPage(1); }} className="w-full px-4 py-3 text-left font-black text-xs border-b-2 border-black last:border-0 hover:bg-yellow-400 flex items-center gap-2">
                      <Building2 size={14}/> {po.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* FILTERS */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4 space-y-2">
             <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Rentang Tanggal</label>
             <div className="flex items-center gap-2">
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="flex-1 p-3 border-2 border-black rounded-xl font-bold text-xs outline-none focus:bg-yellow-50" />
                <span className="font-black text-xs">S/D</span>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="flex-1 p-3 border-2 border-black rounded-xl font-bold text-xs outline-none focus:bg-yellow-50" />
             </div>
          </div>
          <div className="md:col-span-3 space-y-2">
             <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Status</label>
             <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full p-3 border-2 border-black rounded-xl font-black text-xs uppercase bg-white outline-none cursor-pointer">
                <option value="ALL">Semua Status</option>
                <option value="SUCCESS">Success</option>
                <option value="PENDING">Pending</option>
                <option value="REFUNDED">Refunded</option>
                <option value="CANCELLED">Cancelled</option>
             </select>
          </div>
          <div className="md:col-span-3 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input 
              type="text" placeholder="Cari Kode/Nama..." 
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border-2 border-black rounded-xl font-bold text-xs outline-none"
            />
          </div>
          <button onClick={handleExport} className="md:col-span-2 bg-black text-white p-3.5 rounded-xl font-black uppercase text-[10px] hover:bg-zinc-800 transition-all flex items-center justify-center gap-2">
            <Download size={16}/> Export
          </button>
        </div>

        {/* TABLE */}
        <div className="bg-white border-4 border-black rounded-[2rem] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-widest">
                <tr>
                  <th className="p-6">Waktu</th>
                  <th className="p-6">PO & Trip</th>
                  <th className="p-6">Customer</th>
                  <th className="p-6 text-right">Nominal</th>
                  <th className="p-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-zinc-100">
                {loading ? (
                  <tr><td colSpan={5} className="p-20 text-center animate-pulse font-black text-zinc-300 uppercase italic">Memuat Data...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={5} className="p-20 text-center font-black text-zinc-300 uppercase italic">Tidak ada transaksi ditemukan.</td></tr>
                ) : data.map(item => (
                  <tr key={item.bookingCode} className="hover:bg-zinc-50 transition-colors">
                    <td className="p-6">
                      <p className="font-black text-xs">{format(new Date(item.createdAt), 'dd MMM yyyy')}</p>
                      <p className="text-[9px] text-zinc-400 font-bold">{format(new Date(item.createdAt), 'HH:mm')} WITA</p>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-yellow-400 border-2 border-black rounded text-[8px] font-black uppercase">
                          {item.trip?.poBus?.name}
                        </span>
                        <span className="font-black text-[10px]">#{item.bookingCode}</span>
                      </div>
                      <p className="text-[10px] font-bold text-zinc-500 uppercase italic">
                        {item.trip?.originTerminal?.cityName} &rarr; {item.trip?.destinationTerminal?.cityName}
                      </p>
                    </td>
                    <td className="p-6">
                      <p className="font-black text-xs uppercase">{item.user?.name || 'Walk-in Customer'}</p>
                      <p className="text-[9px] text-zinc-400 font-bold">{item.contactPhone}</p>
                    </td>
                    <td className="p-6 text-right">
                      <p className="font-black text-sm">Rp {Number(item.totalAmount).toLocaleString('id-ID')}</p>
                      <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-tighter">{item.tickets?.length} Tiket</p>
                    </td>
                    <td className="p-6 text-center">
                      <span className={`px-3 py-1 rounded-full text-[8px] font-black border-2 border-black uppercase ${
                        item.status === 'SUCCESS' ? 'bg-green-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 
                        item.status === 'PENDING' ? 'bg-yellow-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 
                        'bg-zinc-200 text-zinc-400'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* PAGINATION CONTROLS */}
        {!loading && totalPages > 1 && (
          <footer className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 border-4 border-black rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">
              Total Database: <span className="text-black">{totalItems}</span> Transaksi
            </p>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 border-2 border-black rounded-lg hover:bg-yellow-400 disabled:opacity-20 transition-all"
              >
                <ChevronLeft size={20}/>
              </button>
              <div className="px-6 py-2 bg-zinc-950 text-white border-2 border-black rounded-xl font-black text-xs italic tracking-tighter">
                Halaman {currentPage} / {totalPages}
              </div>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border-2 border-black rounded-lg hover:bg-yellow-400 disabled:opacity-20 transition-all"
              >
                <ChevronRight size={20}/>
              </button>
            </div>
          </footer>
        )}

      </div>
    </div>
  );
}