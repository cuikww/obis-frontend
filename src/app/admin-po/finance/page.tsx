"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { reportApi } from '@/features/admin-po/services/reportApi';
import { Download, Search, Loader2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import * as XLSX from 'xlsx';

export default function FinanceReportPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-01'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const fetchData = async () => {
    setLoading(true);
    try {
      let endDateTime = endDate;
      if (endDate && !endDate.includes('T')) {
        endDateTime = `${endDate}T23:59:59.999Z`;
      }

      const res = await reportApi.getPoReport({ 
        startDate, 
        endDate: endDateTime,
        status: statusFilter === 'ALL' ? undefined : statusFilter 
      });
      
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Gagal mengambil data laporan:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate, statusFilter]);

  const totalRevenue = useMemo(() => {
    return data.reduce((sum, item) => {
      if (item.status === 'SUCCESS' || item.status === 'COMPLETED' || item.status === 'SETTLED') {
        return sum + Number(item.totalAmount || 0);
      } 
      else if (item.status === 'REFUNDED' || (item.status === 'CANCELLED' && item.refundReason && !item.refundRejectionReason)) {
        const penalty = item.refundPenaltyAmount ? Number(item.refundPenaltyAmount) : Number(item.totalAmount) * 0.25;
        return sum + penalty;
      }
      return sum;
    }, 0);
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.bookingCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [data, searchQuery]);

  const exportToExcel = () => {
    const tableData = filteredData.map(row => {
      const isRefunded = row.status === 'REFUNDED' || (row.status === 'CANCELLED' && row.refundReason && !row.refundRejectionReason);
      const finalNominal = isRefunded 
        ? Number(row.refundPenaltyAmount || (row.totalAmount * 0.25)) 
        : Number(row.totalAmount || 0);

      const origin = (row.trip?.originTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '');
      const dest = (row.trip?.destinationTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '');

      return {
        'Waktu Transaksi': format(new Date(row.createdAt), 'dd-MM-yyyy HH:mm'),
        'Kode Booking': row.bookingCode,
        'Tgl Keberangkatan': row.trip?.departureTime ? format(new Date(row.trip.departureTime), 'dd-MM-yyyy HH:mm') : '-',
        'Rute': `${origin || '-'} - ${dest || '-'}`,
        'Customer': row.user?.name || 'Walk-in',
        'Kontak': row.contactPhone || '-',
        'Nominal Pendapatan PO': finalNominal,
        'Status Transaksi': isRefunded ? 'REFUNDED' : row.status
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(tableData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Transaksi");
    XLSX.writeFile(workbook, `Laporan_PO_${startDate}_ke_${endDate}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-10 font-sans text-black">
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
        
        {/* HEADER */}
        <div className="pb-4 border-b-4 border-black">
          <h1 className="text-2xl md:text-3xl font-black uppercase italic tracking-tighter">Laporan Transaksi</h1>
          <p className="text-[10px] md:text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">Pantau Arus Kas & Riwayat Pemesanan PO</p>
        </div>

        {/* WIDGETS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* REVENUE CARD */}
          <div className="bg-white border-4 border-black rounded-3xl p-6 md:p-8 flex flex-col justify-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Download size={80} />
            </div>
            <div className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-2">Total Pendapatan (Periode Ini)</div>
            <div className="text-3xl md:text-4xl font-black tracking-tighter text-black">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-zinc-500 text-[9px] font-bold uppercase italic">Sudah Termasuk Denda Pembatalan (25%)</span>
            </div>
          </div>

          {/* EXPORT & DATE FILTER CARD */}
          <div className="p-6 md:p-8 bg-white rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(250,204,21,1)]">
            <div className="text-sm font-black mb-4 uppercase italic tracking-wider flex items-center gap-2">
              <Calendar size={16} /> Filter Periode
            </div>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full sm:flex-1 p-3 bg-zinc-50 border-2 border-black rounded-xl outline-none focus:bg-yellow-50 text-xs font-black uppercase" 
                />
                <span className="font-black text-zinc-400 text-xs">S/D</span>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full sm:flex-1 p-3 bg-zinc-50 border-2 border-black rounded-xl outline-none focus:bg-yellow-50 text-xs font-black uppercase" 
                />
              </div>
              <button 
                onClick={exportToExcel}
                className="w-full py-4 bg-black hover:bg-zinc-800 text-white rounded-xl font-black text-xs uppercase tracking-widest flex justify-center items-center gap-2 transition-all active:translate-y-1 active:shadow-none shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
              >
                <Download size={16} /> Unduh Excel
              </button>
            </div>
          </div>
        </div>

        {/* SEARCH & FILTER BAR */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text"
              placeholder="Cari Kode atau Nama..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-4 bg-white border-4 border-black rounded-2xl outline-none focus:bg-zinc-50 transition-all text-xs font-bold"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-64 px-4 py-4 bg-yellow-400 border-4 border-black rounded-2xl font-black text-xs uppercase outline-none cursor-pointer shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            <option value="ALL">Semua Status</option>
            <option value="SUCCESS">Success / Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* DATA TABLE SECTION */}
        <div className="bg-white rounded-3xl border-4 border-black overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-zinc-950 text-white">
                <tr>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">Transaksi</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">Detail Order</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">Rute & Jadwal</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-right">Pendapatan</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-zinc-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <Loader2 className="animate-spin mx-auto text-yellow-400" size={40} />
                      <p className="mt-4 font-black uppercase italic text-zinc-300">Sinkronisasi Data...</p>
                    </td>
                  </tr>
                ) : filteredData.length > 0 ? (
                  filteredData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((row) => {
                    const isRefunded = row.status === 'REFUNDED' || (row.status === 'CANCELLED' && row.refundReason && !row.refundRejectionReason);
                    const displayNominal = isRefunded 
                      ? Number(row.refundPenaltyAmount || (row.totalAmount * 0.25)) 
                      : Number(row.totalAmount || 0);
                    const isPureCancelled = row.status === 'CANCELLED' && !isRefunded;

                    return (
                      <tr key={row.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-black text-xs">{format(new Date(row.createdAt), 'dd MMM yyyy', { locale: localeID })}</p>
                          <p className="text-[9px] uppercase text-zinc-400 font-bold mt-0.5">{format(new Date(row.createdAt), 'HH:mm')} WITA</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-black text-xs tracking-tight">#{row.bookingCode}</p>
                          <p className="text-zinc-500 text-[9px] uppercase font-black mt-1 truncate max-w-[150px]">
                            {row.user?.name || 'Walk-in'}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-xs uppercase italic">
                            {(row.trip?.originTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '')} &rarr; {(row.trip?.destinationTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '')}
                          </p>
                          <p className="text-[9px] font-black text-blue-600 mt-1 uppercase">
                            {row.trip?.departureTime ? format(new Date(row.trip.departureTime), 'dd MMM yy | HH:mm') : '-'}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {isRefunded && <p className="text-[8px] text-red-500 font-black uppercase mb-1">Penalty 25%</p>}
                          <p className={`font-black text-sm ${isPureCancelled ? 'text-zinc-200' : 'text-black'}`}>
                            Rp {isPureCancelled ? '0' : displayNominal.toLocaleString('id-ID')}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                            row.status === 'SUCCESS' ? 'bg-green-400' : 
                            isRefunded ? 'bg-blue-400 text-white' : 
                            row.status === 'PENDING' ? 'bg-yellow-400' : 
                            'bg-zinc-100 text-zinc-400'
                          }`}>
                            {isRefunded ? 'REFUNDED' : row.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-20 text-center font-black uppercase italic text-zinc-300">
                      Data tidak ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}