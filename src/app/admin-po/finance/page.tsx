"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { reportApi } from '@/features/admin-po/services/reportApi';
import { Download, Search, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

export default function FinanceReportPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Filter Tanggal
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-01'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await reportApi.getPoReport({ 
        startDate, 
        endDate,
        status: statusFilter === 'ALL' ? undefined : statusFilter 
      });
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Gagal mengambil data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate, statusFilter]);

  // Kalkulasi Total Pendapatan Sederhana
  const totalRevenue = useMemo(() => {
    return data
      .filter(x => x.status === 'SUCCESS' || x.status === 'SETTLED')
      .reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.bookingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.user?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [data, searchQuery]);

  // Fitur Export Excel (Fix: Menggunakan XLSX.writeFile)
  const exportToExcel = () => {
    const tableData = filteredData.map(row => ({
      Waktu: format(new Date(row.createdAt), 'dd-MM-yyyy HH:mm'),
      'Kode Booking': row.bookingCode,
      Trip: `${row.trip?.originTerminal?.cityName || ''} - ${row.trip?.destinationTerminal?.cityName || ''}`,
      Customer: row.user?.name || 'Walk-in',
      Metode: row.paymentMethod || '-',
      Nominal: Number(row.totalAmount || 0),
      Status: row.status
    }));

    const worksheet = XLSX.utils.json_to_sheet(tableData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Transaksi");
    XLSX.writeFile(workbook, `Laporan_PO_${startDate}_ke_${endDate}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-white p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="pb-4 border-b-2 border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Laporan Transaksi</h1>
        </div>

        {/* Baris Atas: Ringkasan & Filter (2 Kolom) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card Pendapatan: Sederhana (Tanpa Online/Offline) */}
          <div className="bg-gray-100 rounded-xl p-8 flex flex-col justify-center border border-gray-200 shadow-sm">
            <div className="text-gray-500 text-xs font-bold uppercase tracking-[0.15em] mb-2">
              Total Pendapatan (Periode Ini)
            </div>
            <div className="text-gray-900 text-4xl font-extrabold">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-gray-500 text-xs font-medium italic">Sudah termasuk transaksi lunas & selesai</span>
            </div>
          </div>

          {/* Card Filter & Export */}
          <div className="p-8 bg-white rounded-xl border-2 border-gray-200 flex flex-col justify-between shadow-sm">
            <div className="text-black text-sm font-bold mb-4 uppercase tracking-wider">Rentang Waktu & Export</div>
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

        {/* Baris Tengah: Cari & Status */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-3 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="Cari Kode Booking atau Nama..."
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
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Baris Bawah: Tabel Laporan */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-900">
                <tr>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Waktu</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Kode Booking</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Trip</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Customer</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest">Metode</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest text-right">Jumlah</th>
                  <th className="px-6 py-4 text-gray-700 text-[10px] font-bold uppercase tracking-widest text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-20 text-center">
                      <Loader2 className="animate-spin mx-auto text-gray-300" size={32} />
                    </td>
                  </tr>
                ) : filteredData.length > 0 ? filteredData.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-gray-600 text-xs whitespace-nowrap">
                      {format(new Date(row.createdAt), 'dd-MM-yy HH:mm')}
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-bold text-sm">
                      {row.bookingCode}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs font-medium">
                      {row.trip?.originTerminal?.cityName.split(' ')[0]} → {row.trip?.destinationTerminal?.cityName.split(' ')[0]}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs">
                      {row.user?.name || 'Walk-in'}
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-[10px] font-bold uppercase italic">
                      {row.paymentMethod || 'Tunai'}
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-extrabold text-sm text-right whitespace-nowrap">
                      Rp {Number(row.totalAmount).toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider border ${
                        row.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                        row.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                        'bg-gray-50 text-gray-500 border-gray-100'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="py-20 text-center text-gray-400 italic text-sm">
                      Tidak ada data transaksi dalam periode ini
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