"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { 
  Loader2, Download, Bus, MapPin, CalendarClock, 
  Ban, Star, X, Eye, AlertCircle, CheckCircle2, 
  Home, User, MessageSquare, Ticket, ArrowLeft, LogOut, Menu,
  Users, Info, MonitorPlay, Wifi, Coffee, Wind, MapPinned, Navigation
} from 'lucide-react';
import QRCode from 'react-qr-code';
import AlertModal from '@/components/ui/AlertModal';

// --- HELPER FORMATTING ---
const formatRupiah = (price?: number | string) => {
  if (!price) return 'Rp 0';
  const num = typeof price === 'string' ? parseInt(price) : price;
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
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
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  
  // States
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'PAST'>('ACTIVE');
  const [isHydrated, setIsHydrated] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); 
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Modal States
  const [reviewModal, setReviewModal] = useState({ isOpen: false, poBusId: '', poName: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [previewProof, setPreviewProof] = useState<string | null>(null);
  const [detailModal, setDetailModal] = useState<any | null>(null);

  // Alert State
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'success'|'error'|'info' 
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

    fetchHistory();
  }, [user, isHydrated]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await customerApi.getOrderHistory();
      setBookings(data || []); 
    } catch (error) {
      console.error('Gagal mengambil riwayat pesanan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari LaloBus?")) {
      logout();
      window.location.href = '/';
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingReview(true);
    try {
      await customerApi.createReview({ 
        poBusId: reviewModal.poBusId, 
        rating: reviewForm.rating, 
        comment: reviewForm.comment 
      });
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Terima kasih! Ulasan Anda berhasil dikirim.', type: 'success' });
      setReviewModal({ isOpen: false, poBusId: '', poName: '' });
      setReviewForm({ rating: 5, comment: '' });
      fetchHistory(); 
    } catch (error: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: error.response?.data?.message || 'Gagal mengirim ulasan.', type: 'error' });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // FUNGSI UNDUH PDF
  const handleDownloadPDF = async (bookingCode: string) => {
    setDownloadingId(bookingCode);
    try {
      const { default: html2canvas } = await import('html2canvas-pro');
      const { default: jsPDF } = await import('jspdf');

      const printElement = document.getElementById(`print-template-${bookingCode}`);
      if (!printElement) throw new Error("Template tiket tidak ditemukan");

      const clone = printElement.cloneNode(true) as HTMLElement;
      clone.style.position = 'absolute';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      clone.style.display = 'flex'; 
      document.body.appendChild(clone);

      const canvas = await html2canvas(clone, {
        scale: 2, 
        useCORS: true, 
        backgroundColor: '#ffffff',
        windowWidth: 1024
      });

      document.body.removeChild(clone);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const margin = 10; 
      const printWidth = pdfWidth - (margin * 2);
      const printHeight = (canvas.height * printWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', margin, 20, printWidth, printHeight);
      pdf.save(`Tiket-LaloBus-${bookingCode}.pdf`);
    } catch (error) {
      console.error('Gagal mengunduh PDF:', error);
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terjadi kesalahan saat mengekspor tiket.', type: 'error' });
    } finally {
      setDownloadingId(null);
    }
  };

  if (!isHydrated) return null;

  const activeBookings = bookings.filter(b => b.status === 'SUCCESS' || b.status === 'PENDING');
  const pastBookings = bookings.filter(b => 
    ['CANCELLED', 'REFUND_REQUESTED', 'REFUND_REJECTED', 'REFUNDED', 'COMPLETED'].includes(b.status)
  );

  const displayedBookings = activeTab === 'ACTIVE' ? activeBookings : pastBookings;

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col relative overflow-x-hidden">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      {/* OVERLAY MOBILE SIDEBAR */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/60 z-[60] md:hidden backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
      )}

      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-4 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)} 
            className="p-2 md:hidden hover:bg-zinc-100 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all"
          >
            {isMenuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
          <button onClick={() => router.back()} className="p-2 hidden md:flex hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
            <ArrowLeft size={24}/>
          </button>
          <Link href="/" className="font-black text-xl md:text-2xl tracking-tighter uppercase italic">LaloBus</Link>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <Link href="/" className="px-3 py-2 md:px-4 md:py-2.5 bg-white border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase hover:bg-yellow-400 transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
            <Home size={16} /> <span className="hidden sm:inline">Beranda</span>
          </Link>
          <button onClick={handleLogout} className="px-3 py-2 md:px-4 md:py-2.5 bg-white text-red-600 border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase hover:bg-red-500 hover:text-white transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
            <LogOut size={16} /> <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </nav>

      <div className="flex flex-1">
        {/* SIDEBAR NAVIGATION */}
        <aside className={`
          fixed md:sticky top-0 md:top-20 left-0 h-screen md:h-[calc(100vh-5rem)] 
          w-72 bg-white border-r-4 border-black py-8 z-[70]
          transition-transform duration-300 ease-in-out
          ${isMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="px-6 mb-6 flex justify-between items-center">
            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Menu Akun</p>
            <button onClick={() => setIsMenuOpen(false)} className="md:hidden p-1 bg-zinc-100 border-2 border-black rounded-md"><X size={16}/></button>
          </div>
          <nav className="flex flex-col gap-2">
            {[
              { name: 'Pesanan Saya', path: '/history', icon: Ticket },
              { name: 'Profil Saya', path: '/profile', icon: User },
              { name: 'Pusat Bantuan', path: '/complaints', icon: MessageSquare }
            ].map((item) => (
              <Link 
                key={item.path} 
                href={item.path} 
                onClick={() => setIsMenuOpen(false)}
                className={`pl-6 pr-4 py-4 font-bold uppercase text-xs flex items-center gap-3 transition-all
                ${pathname === item.path ? 'bg-yellow-400 border-r-8 border-black font-black italic text-sm' : 'text-zinc-500 hover:text-black hover:bg-zinc-50'}`}
              >
                <item.icon size={18} /> {item.name}
              </Link>
            ))}
          </nav>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-4 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-8">
            <header>
              <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-6">Pesanan Saya</h2>
              
              <div className="flex gap-4 border-b-4 border-zinc-200 overflow-x-auto no-scrollbar">
                <button 
                  onClick={() => setActiveTab('ACTIVE')} 
                  className={`pb-3 px-2 font-black uppercase text-xs md:text-sm whitespace-nowrap transition-all border-b-4 -mb-1 ${activeTab === 'ACTIVE' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
                >
                  Tiket Aktif ({activeBookings.length})
                </button>
                <button 
                  onClick={() => setActiveTab('PAST')} 
                  className={`pb-3 px-2 font-black uppercase text-xs md:text-sm whitespace-nowrap transition-all border-b-4 -mb-1 ${activeTab === 'PAST' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
                >
                  Riwayat ({pastBookings.length})
                </button>
              </div>
            </header>

            {loading ? (
               <div className="py-20 text-center flex flex-col items-center">
                 <Loader2 className="animate-spin text-yellow-500 mb-4" size={48} />
                 <p className="font-black uppercase italic text-zinc-400">Sinkronisasi Tiket...</p>
               </div>
            ) : displayedBookings.length === 0 ? (
              <div className="p-10 md:p-16 border-4 border-dashed border-zinc-300 rounded-[30px] md:rounded-[40px] text-center bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)]">
                <Bus className="mx-auto text-zinc-300 mb-4" size={48} />
                <p className="font-black uppercase italic text-zinc-400 text-sm md:text-base">Belum ada pesanan di kategori ini.</p>
                <Link href="/" className="mt-6 inline-block bg-black text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] md:text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  Cari Tiket Sekarang
                </Link>
              </div>
            ) : (
              <div className="space-y-6 pb-10">
                {displayedBookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((booking) => {
                  const poName = booking?.trip?.poBus?.name || 'Operator Bus';
                  const poLogo = booking?.trip?.poBus?.logoUrl;
                  const originName = booking?.trip?.originTerminal?.cityName || '-';
                  const destName = booking?.trip?.destinationTerminal?.cityName || '-';
                  const departureTime = booking?.trip?.departureTime;
                  const tickets = Array.isArray(booking?.tickets) ? booking.tickets : [];

                  const isTrulyRefunded = booking.status === 'REFUNDED' || (booking.status === 'CANCELLED' && booking.refundReason && !booking.refundRejectionReason);

                  // Status Logic
                  let statusColor = 'bg-zinc-200 text-black';
                  let statusLabel = booking.status;

                  if (booking.status === 'SUCCESS') statusColor = 'bg-green-400';
                  else if (booking.status === 'PENDING') statusColor = 'bg-yellow-400';
                  else if (isTrulyRefunded) { statusColor = 'bg-blue-500 text-white'; statusLabel = 'REFUND BERHASIL'; }
                  else if (booking.status === 'REFUND_REQUESTED') { statusColor = 'bg-orange-500 text-white'; statusLabel = 'REFUND DIPROSES'; }
                  else if (booking.status === 'REFUND_REJECTED') { statusColor = 'bg-red-500 text-white'; statusLabel = 'REFUND DITOLAK'; }
                  else if (booking.status === 'CANCELLED') { statusColor = 'bg-red-500 text-white'; statusLabel = 'DIBATALKAN'; }

                  return (
                    <div key={booking.bookingCode} className="relative">
                      
                      {/* ========================================= */}
                      {/* HIDDEN PRINT TEMPLATE (PDF EXPORT ONLY)   */}
                      {/* ========================================= */}
                      <div 
                        id={`print-template-${booking.bookingCode}`} 
                        className="hidden flex-row bg-white w-[900px] border-4 border-black rounded-3xl overflow-hidden shadow-none text-black"
                      >
                        <div className="flex-1 p-8 border-r-4 border-black flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-center mb-6 border-b-4 border-black pb-4">
                              <h1 className="text-3xl font-black italic uppercase text-black">LaloBus <span className="text-xl text-zinc-500 font-bold not-italic ml-2">Boarding Pass</span></h1>
                              <div className="text-right">
                                <p className="text-sm font-black text-zinc-600 uppercase">Kode Booking</p>
                                <p className="text-2xl font-black bg-zinc-100 text-black px-3 py-1 rounded border-2 border-black inline-block mt-1">#{booking.bookingCode}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 mb-6">
                              <div className="w-16 h-16 border-2 border-black rounded-xl overflow-hidden bg-white">
                                {poLogo ? <img src={poLogo} alt="Logo" className="w-full h-full object-cover" /> : <Bus size={32} className="m-auto mt-4 text-black"/>}
                              </div>
                              <div>
                                <h2 className="text-2xl font-black uppercase italic text-black">{poName}</h2>
                                <p className="text-sm font-bold text-zinc-800">{booking.trip?.bus?.busType?.name || 'Bus'}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6 mb-6">
                              <div className="bg-zinc-50 p-4 rounded-xl border-2 border-black">
                                <p className="text-xs font-black text-zinc-600 uppercase mb-1">Keberangkatan</p>
                                <p className="text-lg font-black text-black">{originName}</p>
                                <p className="text-sm font-bold text-zinc-800 mt-2">{formatDate(departureTime)}</p>
                                <p className="text-sm font-bold text-zinc-800">{formatTime(departureTime)} WITA</p>
                              </div>
                              <div className="bg-zinc-50 p-4 rounded-xl border-2 border-black">
                                <p className="text-xs font-black text-zinc-600 uppercase mb-1">Tujuan</p>
                                <p className="text-lg font-black text-black">{destName}</p>
                                <p className="text-sm font-bold text-zinc-800 mt-2">Total Harga</p>
                                <p className="text-sm font-bold text-zinc-800">{formatRupiah(booking.finalAmount)}</p>
                              </div>
                            </div>

                            <div>
                              <p className="text-sm font-black text-black uppercase mb-3 border-b-2 border-black pb-1">Daftar Penumpang ({tickets.length})</p>
                              <div className="grid grid-cols-2 gap-3">
                                {tickets.map((t: any, idx: number) => (
                                  <div key={idx} className="flex flex-col bg-zinc-100 px-4 py-3 rounded-lg border-2 border-black text-black">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <p className="font-bold text-black text-sm">{t.passengerName}</p>
                                        <p className="font-medium text-zinc-700 text-xs">{t.passengerAge} Tahun</p>
                                      </div>
                                      <div className="text-right">
                                        <p className="font-black text-zinc-600 text-[10px] uppercase">Kursi</p>
                                        <p className="font-black text-blue-700 text-lg leading-none">{t.seatNumber}</p>
                                      </div>
                                    </div>
                                    
                                    {/* ✅ TAMPILAN NOTE UNTUK PDF CETAK ✅ */}
                                    {(t.pickupPoint || t.dropoffPoint) && (
                                      <div className="border-t-2 border-dashed border-zinc-300 pt-2 mt-2 grid grid-cols-1 gap-1.5">
                                        {t.pickupPoint && (
                                          <div>
                                            <p className="text-[8px] font-black text-blue-600 uppercase leading-none mb-0.5">Jemput:</p>
                                            <p className="text-[10px] font-bold text-black leading-tight line-clamp-2">{t.pickupPoint}</p>
                                          </div>
                                        )}
                                        {t.dropoffPoint && (
                                          <div>
                                            <p className="text-[8px] font-black text-red-600 uppercase leading-none mb-0.5">Turun:</p>
                                            <p className="text-[10px] font-bold text-black leading-tight line-clamp-2">{t.dropoffPoint}</p>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* BAGIAN QR CETAK */}
                        <div className="w-[300px] bg-yellow-400 p-8 flex flex-col items-center justify-center relative">
                          <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border-r-4 border-black"></div>
                          <div className="bg-white p-4 border-4 border-black rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] mb-6">
                            <QRCode value={booking.bookingCode} size={180} />
                          </div>
                          <h3 className="font-black text-xl uppercase tracking-widest text-black mb-1">Scan Disini</h3>
                          <p className="font-bold text-sm text-black text-center">Tunjukkan QR ini kepada<br/>petugas agen di terminal.</p>
                        </div>
                      </div>
                      {/* ========================================= */}

                      {/* TAMPILAN KARTU TIKET UTAMA (UI) */}
                      <div className="bg-white border-4 border-black rounded-[25px] md:rounded-[30px] overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row relative z-10">
                        <div className="flex-1 p-5 md:p-8 border-b-4 md:border-b-0 md:border-r-4 border-black flex flex-col gap-6">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-[8px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Booking Code</p>
                              <p className="font-bold text-xs md:text-sm bg-zinc-100 px-3 py-1 rounded border-2 border-black inline-block">#{booking.bookingCode}</p>
                            </div>
                            <div className={`px-3 py-1.5 border-2 border-black rounded-full font-black text-[8px] md:text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${statusColor}`}>
                              {statusLabel}
                            </div>
                          </div>

                          <div className="flex gap-4 items-center bg-zinc-50 p-3 md:p-4 rounded-2xl border-2 border-dashed border-zinc-300">
                            <div className="w-12 h-12 md:w-16 h-16 bg-white border-2 border-black rounded-full flex items-center justify-center overflow-hidden shrink-0">
                              {poLogo ? <img src={poLogo} alt="Logo" className="w-full h-full object-cover" /> : <Bus size={24}/>}
                            </div>
                            <div className="overflow-hidden">
                              <h3 className="text-lg md:text-2xl font-black uppercase italic leading-none mb-1 truncate">{poName}</h3>
                              <p className="text-[10px] md:text-xs font-bold text-zinc-600 flex items-center gap-1.5"><CalendarClock size={12}/> {formatDate(departureTime)} • {formatTime(departureTime)}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-[9px] md:text-[10px] font-black text-zinc-500 uppercase mb-1">Rute</p>
                              <p className="font-bold text-xs md:text-sm flex items-center gap-1 truncate text-zinc-800">{originName} → {destName}</p>
                            </div>
                            <div>
                              <p className="text-[9px] md:text-[10px] font-black text-zinc-500 uppercase mb-1">Total Penumpang</p>
                              <p className="font-bold text-xs md:text-sm flex items-center gap-1 text-zinc-800"><Users size={14}/> {tickets.length} Orang</p>
                            </div>
                            <div className="col-span-2 md:col-span-1">
                              <p className="text-[9px] md:text-[10px] font-black text-zinc-500 uppercase mb-1">Total Harga</p>
                              <p className="font-black text-xs md:text-sm text-black uppercase">{formatRupiah(booking.finalAmount)}</p>
                            </div>
                          </div>

                          {/* ACTIONS */}
                          {booking.status === 'SUCCESS' && (
                            <div className="flex flex-wrap gap-2 mt-2 pt-4 border-t-2 border-dashed border-zinc-200">
                              <button 
                                onClick={() => setDetailModal(booking)}
                                className="flex-1 bg-blue-100 border-2 border-blue-600 text-blue-700 px-3 py-2.5 md:py-3 rounded-xl font-black uppercase italic text-[10px] hover:bg-blue-600 hover:text-white transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 flex items-center justify-center gap-2"
                              >
                                <Info size={14}/> Detail
                              </button>
                              <button 
                                onClick={() => handleDownloadPDF(booking.bookingCode)}
                                disabled={downloadingId === booking.bookingCode}
                                className="flex-1 bg-black text-white px-3 py-2.5 md:py-3 rounded-xl font-black uppercase italic text-[10px] hover:bg-yellow-400 hover:text-black transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {downloadingId === booking.bookingCode ? <Loader2 size={14} className="animate-spin"/> : <Download size={14}/>} 
                                {downloadingId === booking.bookingCode ? 'Memproses...' : 'Unduh'}
                              </button>
                              <button 
                                onClick={() => router.push(`/refund/${booking.bookingCode}`)}
                                className="flex-1 bg-white border-2 border-black text-black px-3 py-2.5 md:py-3 rounded-xl font-black uppercase italic text-[10px] hover:bg-red-500 hover:text-white transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 flex items-center justify-center gap-2"
                              >
                                <Ban size={14}/> Refund
                              </button>
                              <button 
                                onClick={() => setReviewModal({ isOpen: true, poBusId: booking.trip.poBus.id, poName: booking.trip.poBus.name })}
                                className="w-full md:w-auto bg-yellow-100 border-2 border-yellow-400 text-yellow-700 px-4 py-2.5 md:py-3 rounded-xl font-black uppercase italic text-[10px] hover:bg-yellow-400 hover:text-black transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 flex items-center justify-center gap-2"
                              >
                                <Star size={14}/>
                              </button>
                            </div>
                          )}

                          {booking.status === 'PENDING' && booking.paymentDetails?.redirect_url && (
                             <a href={booking.paymentDetails.redirect_url} className="w-full bg-black text-white py-3 rounded-xl font-black uppercase text-center text-xs hover:bg-yellow-400 hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] block">
                               Bayar Sekarang
                             </a>
                          )}
                        </div>

                        {/* QR CODE SISI KANAN / BAWAH */}
                        <div className={`p-6 flex flex-col items-center justify-center relative overflow-hidden shrink-0 ${booking.status === 'SUCCESS' ? 'bg-yellow-400' : 'bg-zinc-200'}`}>
                          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-zinc-50 rounded-full border-r-4 border-black hidden md:block"></div>
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-zinc-50 rounded-full border-b-4 border-black md:hidden"></div>
                          
                          <div className={`p-3 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4 ${booking.status === 'SUCCESS' ? 'bg-white' : 'bg-zinc-300 opacity-50'}`}>
                            {booking.status === 'SUCCESS' ? <QRCode value={booking.bookingCode} size={100} /> : <div className="w-[100px] h-[100px] flex items-center justify-center font-black text-[10px] text-zinc-500 text-center">QR TIDAK<br/>AKTIF</div>}
                          </div>
                          {booking.status === 'SUCCESS' && (
                            <p className="text-center font-black text-[8px] md:text-[10px] uppercase tracking-widest leading-tight text-black">Boarding Pass<br/>Scan di Terminal</p>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* MODAL DETAIL TIKET & PENUMPANG */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[30px] md:rounded-[40px] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-200 flex flex-col">
            <header className="bg-blue-400 p-6 border-b-4 border-black flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-black uppercase italic text-lg md:text-xl text-black leading-none">Detail Perjalanan</h3>
                <p className="font-bold text-xs text-blue-900 mt-1">#{detailModal.bookingCode}</p>
              </div>
              <button onClick={() => setDetailModal(null)} className="bg-black text-white p-2 rounded-full border-2 border-black hover:rotate-90 transition-all shrink-0"><X size={18}/></button>
            </header>
            
            <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col gap-8">
              {/* Info Rute & Waktu */}
              <div className="flex flex-col md:flex-row gap-6 justify-between bg-zinc-50 border-2 border-black rounded-2xl p-5">
                <div className="flex-1">
                  <p className="text-[10px] font-black text-zinc-500 uppercase mb-1">Keberangkatan</p>
                  <p className="font-black text-base text-black">{detailModal.trip?.originTerminal?.cityName}</p>
                  <p className="font-bold text-xs text-zinc-700">{detailModal.trip?.originTerminal?.name}</p>
                  <p className="font-bold text-sm text-blue-700 mt-2">{formatDate(detailModal.trip?.departureTime)} • {formatTime(detailModal.trip?.departureTime)}</p>
                </div>
                <div className="hidden md:flex flex-col items-center justify-center text-zinc-300">
                  <Bus size={24} />
                  <div className="w-full h-0.5 bg-zinc-300 border-dashed my-2"></div>
                </div>
                <div className="flex-1 md:text-right">
                  <p className="text-[10px] font-black text-zinc-500 uppercase mb-1">Tujuan</p>
                  <p className="font-black text-base text-black">{detailModal.trip?.destinationTerminal?.cityName}</p>
                  <p className="font-bold text-xs text-zinc-700">{detailModal.trip?.destinationTerminal?.name}</p>
                  <p className="font-bold text-sm text-blue-700 mt-2">{formatDate(detailModal.trip?.arrivalTime)} • {formatTime(detailModal.trip?.arrivalTime)}</p>
                </div>
              </div>

              {/* Fasilitas Bus */}
              <div>
                <h4 className="font-black text-sm uppercase text-black border-l-4 border-yellow-400 pl-3 mb-4">Informasi Bus & Fasilitas</h4>
                <div className="bg-white border-2 border-black rounded-xl p-4 flex flex-wrap gap-3">
                  <div className="w-full mb-2">
                    <p className="font-black text-base">{detailModal.trip?.bus?.name} <span className="text-sm text-zinc-500 font-bold ml-2">({detailModal.trip?.bus?.busType?.name})</span></p>
                  </div>
                  {detailModal.trip?.bus?.facilities?.map((fac: any) => (
                    <span key={fac.id} className="text-[10px] font-bold uppercase bg-yellow-100 text-yellow-800 border-2 border-yellow-400 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      {fac.name.toLowerCase().includes('ac') && <Wind size={12}/>}
                      {fac.name.toLowerCase().includes('tv') && <MonitorPlay size={12}/>}
                      {fac.name.toLowerCase().includes('wi-fi') && <Wifi size={12}/>}
                      {fac.name.toLowerCase().includes('snack') && <Coffee size={12}/>}
                      {fac.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Daftar Penumpang Lengkap (DENGAN NOTE UI) */}
              <div>
                <h4 className="font-black text-sm uppercase text-black border-l-4 border-blue-400 pl-3 mb-4">Daftar Penumpang ({detailModal.tickets.length})</h4>
                <div className="space-y-4">
                  {detailModal.tickets.map((t: any, idx: number) => (
                    <div key={idx} className="flex flex-col bg-white border-2 border-black p-4 md:p-5 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] gap-4">
                      
                      {/* Baris Atas: Profil & Kursi */}
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100 border-2 border-blue-500 text-blue-700 rounded-full flex items-center justify-center font-black shrink-0">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-black text-sm text-black">{t.passengerName}</p>
                            <p className="font-bold text-xs text-zinc-500">{t.passengerAge} Tahun</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-black uppercase text-zinc-500 mb-0.5">Kursi</p>
                          <p className="font-black text-xl text-blue-700 leading-none">{t.seatNumber}</p>
                        </div>
                      </div>

                      {/* ✅ BARIS BAWAH: NOTES TITIK JEMPUT/TURUN ✅ */}
                      {(t.pickupPoint || t.dropoffPoint) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t-2 border-dashed border-zinc-200 pt-3 mt-1">
                          {t.pickupPoint && (
                            <div className="bg-blue-50 p-3 rounded-lg border-2 border-blue-200">
                              <p className="text-[8px] font-black text-blue-500 uppercase flex items-center gap-1 mb-1.5"><MapPinned size={10}/> Titik Jemput</p>
                              <p className="text-[10px] font-bold text-blue-800 leading-tight">{t.pickupPoint}</p>
                            </div>
                          )}
                          {t.dropoffPoint && (
                            <div className="bg-red-50 p-3 rounded-lg border-2 border-red-200">
                              <p className="text-[8px] font-black text-red-500 uppercase flex items-center gap-1 mb-1.5"><Navigation size={10}/> Titik Turun</p>
                              <p className="text-[10px] font-bold text-red-800 leading-tight">{t.dropoffPoint}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL REVIEW */}
      {reviewModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[30px] md:rounded-[40px] w-full max-w-lg overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-200">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic text-sm md:text-base truncate">Beri Ulasan: {reviewModal.poName}</h3>
              <button onClick={() => setReviewModal({ ...reviewModal, isOpen: false })} className="bg-black text-white p-2 rounded-full border-2 border-black hover:rotate-90 transition-all shrink-0"><X size={18}/></button>
            </header>
            <form onSubmit={handleSubmitReview} className="p-6 md:p-8 space-y-6">
              <div className="space-y-3">
                 <p className="text-[10px] font-black uppercase text-zinc-500 text-center">Berikan Rating Bintang</p>
                 <div className="flex justify-center gap-2">
                   {[1, 2, 3, 4, 5].map((star) => (
                     <button
                       key={star}
                       type="button"
                       onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                       className={`p-2 md:p-3 border-2 border-black rounded-xl transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 ${
                         reviewForm.rating >= star ? 'bg-yellow-400 text-black' : 'bg-zinc-100 text-zinc-300'
                       }`}
                     >
                       <Star size={24} fill={reviewForm.rating >= star ? "currentColor" : "none"} />
                     </button>
                   ))}
                 </div>
              </div>
              <div className="space-y-2">
                 <p className="text-[10px] font-black uppercase text-zinc-500">Komentar Perjalanan</p>
                 <textarea
                   required rows={4}
                   placeholder="Ceritakan pengalaman perjalanan Anda..."
                   value={reviewForm.comment}
                   onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                   className="w-full p-4 border-4 border-black rounded-2xl font-bold text-sm outline-none focus:bg-yellow-50 resize-none"
                 />
              </div>
              <button 
                type="submit" disabled={isSubmittingReview}
                className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 transition-all"
              >
                {isSubmittingReview ? <Loader2 className="animate-spin mx-auto"/> : 'Kirim Ulasan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BUKTI TRANSFER PROOF (PREVIEW) */}
      {previewProof && (
        <div className="fixed inset-0 bg-black/95 z-[300] flex items-center justify-center p-4" onClick={() => setPreviewProof(null)}>
          <div className="relative max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <button onClick={() => setPreviewProof(null)} className="absolute -top-12 right-0 text-white flex items-center gap-2 font-black uppercase text-xs">Tutup <X size={24}/></button>
            <div className="border-4 md:border-8 border-black rounded-3xl overflow-hidden bg-white">
              <img src={previewProof} alt="Proof" className="max-h-[75vh] w-auto mx-auto object-contain" />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}