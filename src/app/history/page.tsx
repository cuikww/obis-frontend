"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { 
  Loader2, Download, Bus, MapPin, CalendarClock, 
  Ban, Star, X, Eye, AlertCircle, CheckCircle2, 
  Home, User, MessageSquare, Ticket, ArrowLeft, LogOut
} from 'lucide-react';
import QRCode from 'react-qr-code';
import AlertModal from '@/components/ui/AlertModal';

const formatRupiah = (price?: number) => {
  if (!price) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
};

const formatTime = (iso?: string) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

const formatDate = (iso?: string) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

export default function OrderHistoryPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'PAST'>('ACTIVE');
  
  const [isHydrated, setIsHydrated] = useState(false);

  const [reviewModal, setReviewModal] = useState<{isOpen: boolean, poBusId: string, poName: string}>({ isOpen: false, poBusId: '', poName: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [previewProof, setPreviewProof] = useState<string | null>(null);

  // STATE UNTUK ALERT CUSTOM
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ 
    isOpen: false, title: '', message: '', type: 'info' 
  });

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return; 

    if (!user) {
      router.push('/');
      return;
    }

    const fetchHistory = async () => {
      try {
        const data = await customerApi.getOrderHistory();
        setBookings(data || []); 
      } catch (error) {
        console.error('Gagal mengambil riwayat pesanan:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user, router, isHydrated]);

  if (!isHydrated) return null;

  const activeBookings = bookings.filter(b => b.status === 'SUCCESS' || b.status === 'PENDING');
  const pastBookings = bookings.filter(b => 
    b.status === 'CANCELLED' || 
    b.status === 'REFUND_REQUESTED' || 
    b.status === 'REFUND_REJECTED' || 
    b.status === 'REFUNDED' || 
    b.status === 'COMPLETED'
  );

  const displayedBookings = activeTab === 'ACTIVE' ? activeBookings : pastBookings;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReview(true);
    try {
      await customerApi.createReview({ poBusId: reviewModal.poBusId, rating: reviewForm.rating, comment: reviewForm.comment });
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Terima kasih! Ulasan Anda berhasil dikirim.', type: 'success' });
      setReviewModal({ isOpen: false, poBusId: '', poName: '' });
      setReviewForm({ rating: 5, comment: '' });
    } catch (error: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: error.response?.data?.message || 'Gagal mengirim ulasan.', type: 'error' });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-black uppercase text-zinc-400 animate-pulse">
        <Loader2 className="animate-spin mr-3 text-yellow-400" size={32} /> Memuat Pesanan...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col">
      
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      {/* MODAL BUKTI TRANSFER (CUSTOMER) */}
      {previewProof && (
        <div className="fixed inset-0 bg-black/95 z-200 flex items-center justify-center p-4">
          <div className="relative max-w-2xl w-full">
            <button onClick={() => setPreviewProof(null)} className="absolute -top-12 right-0 text-white flex items-center gap-2 hover:text-yellow-400 font-black uppercase text-sm transition-colors">
              Tutup <X size={24}/>
            </button>
            <div className="border-8 border-black rounded-3xl overflow-hidden bg-zinc-100 flex justify-center">
              <img src={previewProof} alt="Bukti Transfer" className="max-h-[80vh] w-auto object-contain" />
            </div>
            <p className="text-center text-white mt-4 font-bold text-sm">Ini adalah bukti transfer resmi dari pihak PO Bus.</p>
          </div>
        </div>
      )}

      {/* MODAL REVIEW */}
      {reviewModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-200 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[40px] w-full max-w-lg overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic tracking-tighter">Beri Ulasan: {reviewModal.poName}</h3>
              <button onClick={() => setReviewModal({ isOpen: false, poBusId: '', poName: '' })} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all"><X size={20}/></button>
            </header>
            <form onSubmit={handleSubmitReview} className="p-8 space-y-6">
              <div className="space-y-2">
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Rating Perjalanan</p>
                 <div className="flex gap-2">
                   {[1, 2, 3, 4, 5].map((star) => (
                     <button
                       key={star}
                       type="button"
                       onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                       className={`p-3 border-2 border-black rounded-xl transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none ${
                         reviewForm.rating >= star ? 'bg-yellow-400 text-black' : 'bg-zinc-100 text-zinc-300'
                       }`}
                     >
                       <Star size={28} fill={reviewForm.rating >= star ? "currentColor" : "none"} />
                     </button>
                   ))}
                 </div>
              </div>
              <div className="space-y-2">
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Komentar & Saran</p>
                 <textarea
                   required
                   rows={4}
                   placeholder="Bagaimana pengalaman perjalanan Anda?"
                   value={reviewForm.comment}
                   onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                   className="w-full p-4 border-4 border-black rounded-2xl font-bold text-sm outline-none focus:bg-yellow-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] resize-none"
                 />
              </div>
              <button 
                type="submit" 
                disabled={isSubmittingReview}
                className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex justify-center items-center gap-2"
              >
                {isSubmittingReview ? <Loader2 className="animate-spin" /> : 'KIRIM ULASAN'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* NAVBAR KONSISTEN */}
      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
            <ArrowLeft size={24}/>
          </button>
          <Link href="/" className="font-black text-2xl tracking-tighter uppercase italic hidden md:block hover:text-yellow-500 transition-colors">LaloBus</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="px-4 py-2.5 bg-white border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center gap-2">
            <Home size={16} /> <span className="hidden md:inline">Beranda</span>
          </Link>
          <button onClick={() => {
            if (confirm("Apakah Anda yakin ingin keluar dari LaloBus?")) {
              useAuthStore.getState().logout();
              window.location.href = '/';
            }
          }} className="px-4 py-2 bg-white text-red-600 border-2 border-black rounded-lg font-black text-[10px] md:text-xs uppercase hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 active:translate-y-1 active:shadow-none">
            <LogOut size={14} /> <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR NAVIGATION */}
        {/* SIDEBAR KONSISTEN (Pesanan Saya Aktif) */}
        <aside className="w-64 bg-white border-r-4 border-black py-8 hidden md:flex flex-col gap-2 h-[calc(100vh-5rem)] sticky top-20">
          <div className="px-6 mb-4">
            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Menu Akun</p>
          </div>
          
          {/* MENU 1: PESANAN SAYA (AKTIF KUNING) */}
          <button className="text-left pl-6 pr-4 py-4 bg-yellow-400 border-r-8 border-black font-black uppercase italic text-sm flex items-center gap-3 w-full">
            <Ticket size={16} /> Pesanan Saya
          </button>
          
          {/* MENU 2: PROFIL SAYA (TIDAK AKTIF) */}
          <Link href="/profile" className="pl-6 pr-4 py-4 font-bold text-zinc-500 uppercase text-xs hover:text-black hover:bg-zinc-50 transition-colors flex items-center gap-3">
            <User size={16} /> Profil Saya
          </Link>
          
          {/* MENU 3: PUSAT BANTUAN (TIDAK AKTIF) */}
          <Link href="/complaints" className="pl-6 pr-4 py-4 font-bold text-zinc-500 uppercase text-xs hover:text-black hover:bg-zinc-50 transition-colors flex items-center gap-3">
            <MessageSquare size={16} /> Pusat Bantuan
          </Link>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-8">
            <header>
              <h2 className="text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-6">Pesanan Saya</h2>
              
              <div className="flex gap-4 border-b-4 border-zinc-200">
                <button onClick={() => setActiveTab('ACTIVE')} className={`pb-3 px-2 font-black uppercase text-sm transition-all border-b-4 -mb-1 ${activeTab === 'ACTIVE' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}>
                  Tiket Aktif ({activeBookings.length})
                </button>
                <button onClick={() => setActiveTab('PAST')} className={`pb-3 px-2 font-black uppercase text-sm transition-all border-b-4 -mb-1 ${activeTab === 'PAST' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}>
                  Riwayat ({pastBookings.length})
                </button>
              </div>
            </header>

            {displayedBookings.length === 0 ? (
              <div className="p-16 border-4 border-dashed border-zinc-300 rounded-[40px] text-center bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)]">
                <Bus className="mx-auto text-zinc-300 mb-4" size={48} />
                <p className="font-black uppercase italic text-zinc-400">Belum ada pesanan di kategori ini.</p>
                <Link href="/" className="mt-6 inline-block bg-black text-white px-8 py-3 rounded-xl font-black uppercase text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  Cari Tiket Sekarang
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {displayedBookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((booking) => {
                  const poName = booking?.trip?.poBus?.name || 'PO Tidak Diketahui';
                  const poLogo = booking?.trip?.poBus?.logoUrl;
                  const originName = booking?.trip?.originTerminal?.cityName || '-';
                  const destName = booking?.trip?.destinationTerminal?.cityName || '-';
                  const departureTime = booking?.trip?.departureTime;
                  const tickets = Array.isArray(booking?.tickets) ? booking.tickets : [];

                  const isOldRefundApproved = booking.status === 'CANCELLED' && booking.refundReason && !booking.refundRejectionReason;
                  const isTrulyRefunded = booking.status === 'REFUNDED' || isOldRefundApproved;

                  // LOGIKA WARNA STATUS
                  let statusColor = 'bg-zinc-200 text-black';
                  if (booking.status === 'SUCCESS') statusColor = 'bg-green-400 text-black';
                  else if (booking.status === 'PENDING') statusColor = 'bg-yellow-400 text-black';
                  else if (isTrulyRefunded) statusColor = 'bg-blue-500 text-white'; 
                  else if (booking.status === 'REFUND_REQUESTED') statusColor = 'bg-orange-500 text-white'; 
                  else if (booking.status === 'REFUND_REJECTED' || booking.status === 'CANCELLED') statusColor = 'bg-red-500 text-white';

                  // Format Label Status 
                  let statusLabel = booking.status;
                  if (isTrulyRefunded) statusLabel = 'DANA DIKEMBALIKAN';
                  else if (booking.status === 'REFUND_REQUESTED') statusLabel = 'REFUND DIPROSES';
                  else if (booking.status === 'REFUND_REJECTED') statusLabel = 'REFUND DITOLAK';
                  else if (booking.status === 'CANCELLED') statusLabel = 'DIBATALKAN';

                  return (
                    <div key={booking.id} className={`bg-white border-4 border-black rounded-[30px] overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row ${isTrulyRefunded ? 'opacity-80' : ''}`}>
                      
                      <div className="flex-1 p-6 md:p-8 border-b-4 md:border-b-0 md:border-r-4 border-black flex flex-col justify-between gap-6">
                        
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Order ID</p>
                            <p className="font-bold text-sm bg-zinc-100 px-3 py-1 rounded-md border-2 border-black inline-block">#{booking.bookingCode}</p>
                          </div>
                          <div className={`px-4 py-1.5 border-2 border-black rounded-full font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${statusColor}`}>
                            {statusLabel}
                          </div>
                        </div>

                        <div className="flex gap-4 items-center bg-zinc-50 p-4 rounded-2xl border-2 border-dashed border-zinc-300">
                          <div className="w-16 h-16 bg-white border-2 border-black rounded-full flex items-center justify-center overflow-hidden shrink-0">
                            {poLogo ? <img src={poLogo} alt="PO" className="w-full h-full object-cover" /> : <span className="font-black text-xl">{poName.charAt(0)}</span>}
                          </div>
                          <div>
                            <h3 className="text-2xl font-black uppercase italic leading-none mb-2">{poName}</h3>
                            <p className="text-xs font-bold text-zinc-600 flex items-center gap-1.5"><CalendarClock size={12}/> {formatDate(departureTime)} • {formatTime(departureTime)} WIB</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[10px] font-black text-zinc-400 uppercase mb-1">Rute Perjalanan</p>
                            <p className="font-bold text-sm flex items-center gap-1"><MapPin size={12}/> {originName} &rarr; {destName}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-zinc-400 uppercase mb-1">Kursi ({tickets.length})</p>
                            <p className="font-black text-sm text-blue-600 uppercase">{tickets.length > 0 ? tickets.map((t: any) => t.seatNumber).join(', ') : 'Dibatalkan'}</p>
                          </div>
                        </div>

                        {/* TAMPILAN KHUSUS UNTUK STATUS REFUND */}
                        {isTrulyRefunded && (
                           <div className="mt-4 bg-green-50 border-2 border-green-500 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                             <div className="flex items-center gap-2 text-green-700">
                               <CheckCircle2 size={20} />
                               <div>
                                 <p className="font-black text-xs uppercase tracking-widest">Refund Sukses</p>
                                 <p className="font-bold text-[10px]">Dana telah ditransfer oleh PO Bus.</p>
                               </div>
                             </div>
                             {booking.refundProofUrl ? (
                               <button 
                                 onClick={() => setPreviewProof(booking.refundProofUrl)}
                                 className="bg-white border-2 border-black text-black px-4 py-2 rounded-lg font-black uppercase text-[10px] hover:bg-yellow-400 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2 active:translate-y-1 active:shadow-none"
                               >
                                 <Eye size={12}/> Lihat Bukti
                               </button>
                             ) : (
                               <span className="text-[10px] font-bold text-zinc-400 italic">Tanpa Lampiran Bukti</span>
                             )}
                           </div>
                        )}

                        {booking.status === 'REFUND_REJECTED' && (
                           <div className="mt-4 bg-red-50 border-2 border-red-500 p-4 rounded-xl">
                             <p className="font-black text-xs uppercase text-red-600 flex items-center gap-1 mb-1"><AlertCircle size={14}/> Pengajuan Refund Ditolak</p>
                             <p className="font-bold text-[10px] text-red-800">Alasan Admin: {booking.refundRejectionReason}</p>
                           </div>
                        )}

                        {booking.status === 'REFUND_REQUESTED' && (
                           <div className="mt-4 bg-orange-50 border-2 border-orange-500 p-4 rounded-xl">
                             <p className="font-black text-xs uppercase text-orange-600 flex items-center gap-1 mb-1"><Loader2 size={14} className="animate-spin"/> Menunggu Proses Admin PO</p>
                             <p className="font-bold text-[10px] text-orange-800">Dana akan dikembalikan ke rekening Anda jika disetujui.</p>
                           </div>
                        )}

                        {/* TOMBOL AKSI STANDARD */}
                        {booking.status === 'SUCCESS' && (
                          <div className="flex flex-wrap gap-3 mt-2">
                            <button className="flex-1 bg-black text-white px-6 py-3 rounded-xl font-black uppercase italic text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2">
                              <Download size={14}/> E-Ticket
                            </button>
                            <button 
                              onClick={() => router.push(`/refund/${booking.bookingCode}`)}
                              className="flex-1 bg-white border-2 border-black text-black px-6 py-3 rounded-xl font-black uppercase italic text-xs hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2"
                            >
                              <Ban size={14}/> Refund
                            </button>
                            <button 
                              onClick={() => setReviewModal({ isOpen: true, poBusId: booking.trip.poBus.id, poName: booking.trip.poBus.name })}
                              className="w-full md:flex-1 bg-yellow-100 border-2 border-yellow-400 text-yellow-700 px-6 py-3 rounded-xl font-black uppercase italic text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2"
                            >
                              <Star size={14}/> Beri Ulasan
                            </button>
                          </div>
                        )}
                        
                        {/* PENDING PAYMENT */}
                        {booking.status === 'PENDING' && (
                          <div className="mt-2 p-3 bg-yellow-100 border-2 border-yellow-400 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                            <p className="text-[10px] font-black uppercase text-yellow-800">Menunggu Pembayaran.</p>
                            {booking.paymentDetails?.redirect_url && (
                              <a href={booking.paymentDetails.redirect_url} className="text-[10px] font-black uppercase bg-black text-white px-4 py-2 rounded-lg hover:bg-yellow-500 hover:text-black transition-colors w-full md:w-auto text-center">
                                Bayar Sekarang
                              </a>
                            )}
                          </div>
                        )}

                      </div>

                      {/* QR CODE SISI KANAN */}
                      <div className={`w-full md:w-64 p-6 flex flex-col items-center justify-center relative overflow-hidden ${booking.status === 'SUCCESS' ? 'bg-yellow-400' : 'bg-zinc-200'}`}>
                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-zinc-50 rounded-full border-r-4 border-black hidden md:block"></div>
                        <div className={`p-3 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4 ${booking.status === 'SUCCESS' ? 'bg-white' : 'bg-zinc-300 opacity-50'}`}>
                          {booking.status === 'SUCCESS' && booking.bookingCode ? (
                            <QRCode value={booking.bookingCode} size={120} level="M" />
                          ) : (
                            <div className="w-30 h-30 flex items-center justify-center font-black text-xs text-zinc-500 text-center">TIDAK BERLAKU</div>
                          )}
                        </div>
                        {booking.status === 'SUCCESS' && (
                          <p className="text-center font-black text-[10px] uppercase tracking-widest text-black/70">
                            Scan QR ini saat<br/>boarding di terminal
                          </p>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}