"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { reportApi } from '@/features/admin-po/services/reportApi';
import { Download, Search, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import * as XLSX from 'xlsx';

export default function FinanceReportPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Default filter tanggal: Tanggal 1 bulan ini sampai hari ini
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-01'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const fetchData = async () => {
    setLoading(true);
    try {
      // Amankan end date agar mencakup transaksi sampai jam 23:59 hari tersebut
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

  // Kalkulasi Pendapatan (Tiket Sukses + Penalti 25% dari Refund)
  const totalRevenue = useMemo(() => {
    return data.reduce((sum, item) => {
      // Transaksi Normal
      if (item.status === 'SUCCESS' || item.status === 'COMPLETED' || item.status === 'SETTLED') {
        return sum + Number(item.totalAmount || 0);
      } 
      // Transaksi Refund (Ambil Penalti PO)
      else if (item.status === 'REFUNDED' || (item.status === 'CANCELLED' && item.refundReason && !item.refundRejectionReason)) {
        // Jika refundPenaltyAmount kosong dari DB lama, hitung 25% secara manual
        const penalty = item.refundPenaltyAmount ? Number(item.refundPenaltyAmount) : Number(item.totalAmount) * 0.25;
        return sum + penalty;
      }
      return sum;
    }, 0);
  }, [data]);

  // Filter pencarian teks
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

      // ✅ PERBAIKAN RUTE DI EXCEL
      const origin = (row.trip?.originTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '');
      const dest = (row.trip?.destinationTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '');

      return {
        'Waktu Transaksi': format(new Date(row.createdAt), 'dd-MM-yyyy HH:mm'),
        'Kode Booking': row.bookingCode,
        'Tgl Keberangkatan': row.trip?.departureTime ? format(new Date(row.trip.departureTime), 'dd-MM-yyyy HH:mm') : '-',
        'Rute': `${origin || '-'} - ${dest || '-'}`, // Rute yang sudah bersih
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
    <div className="min-h-screen bg-white p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="pb-4 border-b-2 border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Laporan Transaksi</h1>
          <p className="text-sm text-gray-500 mt-2">Daftar transaksi diurutkan berdasarkan waktu pemesanan pelanggan.</p>
        </div>

        {/* WIDGET ATAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-100 rounded-xl p-8 flex flex-col justify-center border border-gray-200 shadow-sm">
            <div className="text-gray-500 text-xs font-bold uppercase tracking-[0.15em] mb-2">
              Total Pendapatan (Periode Ini)
            </div>
            <div className="text-gray-900 text-4xl font-extrabold">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-gray-500 text-xs font-medium italic">Termasuk transaksi lunas & denda pembatalan (25%)</span>
            </div>
          </div>

          <div className="p-8 bg-white rounded-xl border-2 border-gray-200 flex flex-col justify-between shadow-sm">
            <div className="text-black text-sm font-bold mb-4 uppercase tracking-wider">Rentang Waktu Transaksi & Export</div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input 
                  type="date" 
                  value={startDate} 
                  onChange={(e) => setStartDate(e.target.value)}
                  className="flex-1 p-3 bg-white border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-gray-200 text-sm font-medium" 
                />
                <span className="font-bold text-gray-400">s/d</span>
                <input 
                  type="date" 
                  value={endDate} 
                  onChange={(e) => setEndDate(e.target.value)}
                  className="flex-1 p-3 bg-white border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-gray-200 text-sm font-medium" 
                />
              </div>
              <button 
                onClick={exportToExcel}
                className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-md font-bold text-xs uppercase tracking-widest flex justify-center items-center gap-2 transition-colors"
              >
                <Download size={16} /> Download Laporan (Excel)
              </button>
            </div>
          </div>
        </div>

        {/* SEARCH & FILTER */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-3 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="Cari Kode Booking atau Nama Customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-gray-100 rounded-lg outline-none focus:border-gray-300 transition-all text-sm"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 px-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-lg font-bold text-xs uppercase outline-none cursor-pointer"
          >
            <option value="ALL">Semua Status</option>
            <option value="SUCCESS">Success / Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
            <option value="CANCELLED">Cancelled / Gagal</option>
          </select>
        </div>

        {/* TABEL DATA */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-900">
                <tr>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Transaksi Dibuat</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Kode / Customer</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Rute & Jadwal Trip</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest text-right">Pendapatan PO</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <Loader2 className="animate-spin mx-auto text-gray-300" size={32} />
                    </td>
                  </tr>
                ) : filteredData.length > 0 ? (
                  // Urutkan berdasarkan waktu transaksi (createdAt)
                  filteredData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((row) => {
                    
                    const isRefunded = row.status === 'REFUNDED' || (row.status === 'CANCELLED' && row.refundReason && !row.refundRejectionReason);
                    
                    // Hitung nominal pendapatan PO
                    const displayNominal = isRefunded 
                      ? Number(row.refundPenaltyAmount || (row.totalAmount * 0.25)) 
                      : Number(row.totalAmount || 0);

                    // Hanya tampilkan denda 0 jika status pure cancelled (bukan sukses, bukan refund)
                    const isPureCancelled = row.status === 'CANCELLED' && !isRefunded;

                    return (
                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                      
                      {/* KOLOM 1: Waktu Transaksi */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-bold text-gray-900 text-xs">{format(new Date(row.createdAt), 'dd MMM yyyy', { locale: localeID })}</p>
                        <p className="text-[10px] uppercase text-gray-500 mt-0.5 font-medium">{format(new Date(row.createdAt), 'HH:mm')} WIB</p>
                      </td>
                      
                      {/* KOLOM 2: Kode & Customer */}
                      <td className="px-6 py-4">
                        <p className="text-gray-900 font-bold text-sm tracking-tight">{row.bookingCode}</p>
                        <p className="text-gray-500 text-[10px] uppercase font-bold mt-1 tracking-wider flex items-center gap-1">
                          {row.user?.name || 'Walk-in'} • {row.paymentMethod || 'TUNAI'}
                        </p>
                      </td>
                      
                      {/* KOLOM 3: Info Perjalanan */}
                    <td className="px-6 py-4 font-medium">
                      <p className="font-bold text-gray-800 text-xs">
                        {/* ✅ PERBAIKAN: Hapus tulisan "KOTA " atau "KAB. " agar rapi, atau tampilkan utuh */}
                        {(row.trip?.originTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '') || '-'} 
                        {' '} &rarr; {' '} 
                        {(row.trip?.destinationTerminal?.cityName || '').replace(/KOTA |KABUPATEN |KAB\. /i, '') || '-'}
                      </p>
                      <p className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-wider">
                        Brgkt: {row.trip?.departureTime ? format(new Date(row.trip.departureTime), 'dd MMM yy | HH:mm', { locale: localeID }) : '-'}
                      </p>
                    </td>
                      
                      {/* KOLOM 4: Nominal (Hanya Pendapatan) */}
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        {isRefunded && <p className="text-[9px] text-red-500 font-bold uppercase tracking-widest leading-none mb-1">+ Penalti 25%</p>}
                        <p className={`font-extrabold text-sm ${isPureCancelled ? 'text-gray-300' : 'text-gray-900'}`}>
                          Rp {isPureCancelled ? '0' : displayNominal.toLocaleString('id-ID')}
                        </p>
                      </td>
                      
                      {/* KOLOM 5: Status */}
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider border ${
                          row.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                          isRefunded ? 'bg-blue-50 text-blue-700 border-blue-100' : 
                          row.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                          'bg-gray-50 text-gray-500 border-gray-200'
                        }`}>
                          {isRefunded ? 'REFUNDED' : row.status}
                        </span>
                      </td>

                    </tr>
                  )})
                ) : (
                  <tr>
                    <td colSpan={5} className="py-20 text-center text-gray-400 italic text-sm">
                      Tidak ada data transaksi yang ditemukan.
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