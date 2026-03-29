"use client";
import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { customerApi } from '@/features/customer/services/customerApi';
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import AlertModal from '@/components/ui/AlertModal';

interface PageProps {
  params: Promise<{ bookingCode: string }>;
}

export default function RefundRequestPage({ params }: PageProps) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const bookingCode = unwrappedParams.bookingCode;

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // STATE UNTUK ALERT CUSTOM
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ 
    isOpen: false, title: '', message: '', type: 'info' 
  });

  // Form State
  const [reason, setReason] = useState('Ingin mengubah jadwal');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [accountName, setAccountName] = useState('');

  useEffect(() => {
    if (bookingCode) {
      customerApi.getBooking(bookingCode)
        .then(setBooking)
        .catch((err) => {
          console.error("Error Fetching:", err);
          setAlertConfig({ isOpen: true, title: 'Kesalahan Sistem', message: 'Gagal memuat detail pesanan.', type: 'error' });
        })
        .finally(() => setLoading(false));
    }
  }, [bookingCode]);

  const formatRupiah = (price: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !bankAccount || !accountName) {
      return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Harap lengkapi data rekening untuk pengembalian dana.', type: 'error' });
    }

    setSubmitting(true);
    const combinedReason = `[Refund via ${bankName} - ${bankAccount} a/n ${accountName}] Alasan: ${reason}`;

    try {
      await customerApi.requestRefund(bookingCode, combinedReason);
      setSuccess(true);
    } catch (error: any) {
      setAlertConfig({ isOpen: true, title: 'Pengajuan Gagal', message: error.response?.data?.message || 'Gagal mengajukan refund.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black animate-pulse">MEMUAT DATA...</div>;
  
  if (!booking) return (
    <div className="min-h-screen flex flex-col items-center justify-center font-black gap-4">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      <p>PESANAN #{bookingCode} TIDAK DITEMUKAN</p>
      <Link href="/history" className="text-blue-600 underline">Kembali ke Riwayat</Link>
    </div>
  );

  const penaltyRate = 0.25; 
  const penaltyAmount = (booking.totalAmount || 0) * penaltyRate;
  const refundAmount = (booking.totalAmount || 0) - penaltyAmount;

  if (success) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6 text-black">
        <div className="max-w-md w-full bg-white border-4 border-black p-10 rounded-[40px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] text-center space-y-6">
          <CheckCircle2 size={80} className="mx-auto text-green-500" />
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">Pengajuan Berhasil</h2>
          <p className="font-bold text-sm text-zinc-600">Admin PO akan meninjau permintaan Anda. Dana akan dikembalikan ke rekening yang tertera jika disetujui.</p>
          <button onClick={() => router.push('/history')} className="w-full bg-black text-white py-4 rounded-xl font-black uppercase shadow-[4px_4px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all">Kembali ke Riwayat</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-black flex flex-col">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex items-center sticky top-0 z-50">
        <Link href="/history" className="flex items-center gap-2 font-black text-sm uppercase hover:text-yellow-600 transition-colors">
          <ArrowLeft size={20} /> Kembali
        </Link>
      </nav>

      <main className="flex-1 p-6 md:p-12 max-w-6xl mx-auto w-full">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-8 border-l-8 border-yellow-400 pl-4">Pengajuan Pembatalan</h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 w-full bg-white border-4 border-black rounded-[30px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
            <h3 className="text-xl font-black uppercase border-b-4 border-zinc-200 pb-4">Detail Tiket & Alasan</h3>
            
            <div className="bg-zinc-100 p-4 border-2 border-black rounded-xl">
              <p className="font-black uppercase text-sm">{booking.trip?.poBus?.name || 'PO Bus'}</p>
              <p className="font-bold text-xs text-zinc-600 mt-1">
                {booking.trip?.departureTime ? new Date(booking.trip.departureTime).toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long' }) : '-'} • {booking.trip?.originTerminal?.cityName || '-'} &rarr; {booking.trip?.destinationTerminal?.cityName || '-'}
              </p>
            </div>

            <div className="space-y-4 pt-4">
              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block mb-2">Alasan Pembatalan</label>
                <select value={reason} onChange={e => setReason(e.target.value)} className="w-full p-4 border-2 border-black rounded-xl font-bold bg-white outline-none cursor-pointer focus:border-yellow-400">
                  <option value="Ingin mengubah jadwal">Ingin mengubah jadwal</option>
                  <option value="Sakit / Keadaan Darurat">Sakit / Keadaan Darurat</option>
                  <option value="Tidak jadi berangkat">Tidak jadi berangkat</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block mb-2">Nama Bank / E-Wallet</label>
                <input required type="text" placeholder="Contoh: BCA / Mandiri / GoPay" value={bankName} onChange={e => setBankName(e.target.value)} className="w-full p-4 border-2 border-black rounded-xl font-bold outline-none focus:bg-yellow-50" />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block mb-2">Nomor Rekening / HP</label>
                <input required type="text" placeholder="1234567890" value={bankAccount} onChange={e => setBankAccount(e.target.value)} className="w-full p-4 border-2 border-black rounded-xl font-black tracking-widest text-blue-600 outline-none focus:bg-yellow-50" />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block mb-2">Nama Pemilik Rekening</label>
                <input required type="text" placeholder="Sesuai nama di rekening" value={accountName} onChange={e => setAccountName(e.target.value)} className="w-full p-4 border-2 border-black rounded-xl font-bold outline-none focus:bg-yellow-50" />
              </div>
            </div>
            
            <button type="submit" disabled={submitting} className="lg:hidden w-full bg-black text-white py-5 rounded-2xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex justify-center items-center gap-2">
              {submitting ? <Loader2 className="animate-spin" /> : 'AJUKAN REFUND SEKARANG'}
            </button>
          </div>

          <div className="w-full lg:w-80 shrink-0 space-y-6">
            <div className="bg-zinc-900 border-4 border-black rounded-[30px] p-6 text-white shadow-[8px_8px_0px_0px_rgba(0,0,0,0.3)] sticky top-28">
              <h3 className="text-xl font-black uppercase italic border-b-2 border-zinc-700 pb-4 mb-4">Estimasi</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-zinc-400">Harga Tiket</span>
                  <span className="text-sm font-black">{formatRupiah(booking.totalAmount)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-zinc-400">Potongan ({penaltyRate * 100}%)</span>
                  <span className="text-sm font-black text-red-400">- {formatRupiah(penaltyAmount)}</span>
                </div>
                
                <div className="border-t-2 border-zinc-700 pt-4 mt-2 flex justify-between items-center">
                  <span className="text-sm font-black text-green-400 uppercase">Kembali</span>
                  <span className="text-xl font-black text-green-400">{formatRupiah(refundAmount)}</span>
                </div>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="hidden lg:flex w-full bg-black text-white py-5 rounded-2xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none justify-center items-center gap-2">
              {submitting ? <Loader2 className="animate-spin" /> : 'AJUKAN REFUND'}
            </button>

            <div className="p-4 bg-yellow-100 border-2 border-yellow-400 rounded-xl flex gap-3 text-yellow-800">
              <AlertTriangle size={24} className="shrink-0" />
              <p className="text-[10px] font-bold leading-relaxed">Pengajuan refund hanya bisa dilakukan maksimal 24 jam sebelum keberangkatan.</p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}