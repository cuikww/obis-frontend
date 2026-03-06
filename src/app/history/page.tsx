"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { Loader2, Download, ArrowLeft, Bus, MapPin, CalendarClock, Ban } from 'lucide-react';
import QRCode from 'react-qr-code';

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
  
  // FIX: State Hydration untuk mencegah lemparan paksa (Redirect)
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Menandakan bahwa browser sudah selesai memuat state dari local storage
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return; // Jangan lakukan apa-apa sebelum siap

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

  // Jika belum terhidrasi, jangan render apapun untuk mencegah error class mismacth HTML
  if (!isHydrated) return null;

  const activeBookings = bookings.filter(b => b.status === 'SUCCESS' || b.status === 'PENDING');
  const pastBookings = bookings.filter(b => b.status === 'CANCELLED' || b.status === 'REFUND_REQUESTED' || b.status === 'REFUND_REJECTED' || b.status === 'COMPLETED');

  const displayedBookings = activeTab === 'ACTIVE' ? activeBookings : pastBookings;

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-black uppercase text-zinc-400 animate-pulse">
        <Loader2 className="animate-spin mr-3 text-yellow-400" size={32} /> Memuat Pesanan...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col">
      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-10 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-black tracking-tighter italic uppercase">LaloBus</h1>
        <div className="flex items-center gap-4">
          <Link href="/" className="px-6 py-2.5 bg-white border-2 border-black rounded-lg font-black text-[10px] uppercase italic hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
            <ArrowLeft size={14} /> Kembali ke Beranda
          </Link>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-64 bg-white border-r-4 border-black py-8 hidden md:flex flex-col gap-2 h-[calc(100vh-5rem)] sticky top-20">
          <div className="px-6 mb-4">
            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Akun Saya</p>
          </div>
          <button className="text-left pl-6 pr-4 py-3 bg-yellow-400 border-r-8 border-black font-black uppercase italic text-sm">
            Pesanan Saya
          </button>
          <Link href="/profile" className="pl-6 pr-4 py-3 font-bold text-zinc-500 uppercase text-xs hover:text-black hover:bg-zinc-50 transition-colors">
            Profil
          </Link>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            <header>
              <h2 className="text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-6">Pesanan Saya</h2>
              
              <div className="flex gap-4 border-b-4 border-zinc-200">
                <button 
                  onClick={() => setActiveTab('ACTIVE')}
                  className={`pb-3 px-2 font-black uppercase text-sm transition-all border-b-4 -mb-1 ${activeTab === 'ACTIVE' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
                >
                  Tiket Aktif ({activeBookings.length})
                </button>
                <button 
                  onClick={() => setActiveTab('PAST')}
                  className={`pb-3 px-2 font-black uppercase text-sm transition-all border-b-4 -mb-1 ${activeTab === 'PAST' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
                >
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
                {displayedBookings.map((booking) => {
                  // PERTAHANAN KETAT UNTUK SEMUA DATA RELASI
                  const poName = booking?.trip?.poBus?.name || 'PO Tidak Diketahui';
                  const poLogo = booking?.trip?.poBus?.logoUrl;
                  const poInitial = poName.charAt(0).toUpperCase();
                  const originName = booking?.trip?.originTerminal?.cityName || '-';
                  const destName = booking?.trip?.destinationTerminal?.cityName || '-';
                  const departureTime = booking?.trip?.departureTime;
                  const tickets = Array.isArray(booking?.tickets) ? booking.tickets : [];

                  return (
                    <div key={booking.id} className="bg-white border-4 border-black rounded-[30px] overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row">
                      
                      <div className="flex-1 p-6 md:p-8 border-b-4 md:border-b-0 md:border-r-4 border-black flex flex-col justify-between gap-6">
                        
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Order ID</p>
                            <p className="font-bold text-sm bg-zinc-100 px-3 py-1 rounded-md border-2 border-black inline-block">#{booking.bookingCode || 'ERROR'}</p>
                          </div>
                          <div className={`px-4 py-1.5 border-2 border-black rounded-full font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                            booking.status === 'SUCCESS' ? 'bg-green-400' : 
                            booking.status === 'PENDING' ? 'bg-yellow-400' : 
                            'bg-red-500 text-white'
                          }`}>
                            {booking.status || 'UNKNOWN'}
                          </div>
                        </div>

                        <div className="flex gap-4 items-center bg-zinc-50 p-4 rounded-2xl border-2 border-dashed border-zinc-300">
                          <div className="w-16 h-16 bg-white border-2 border-black rounded-full flex items-center justify-center overflow-hidden shrink-0">
                            {poLogo ? (
                              <img src={poLogo} alt="PO" className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-black text-xl">{poInitial}</span>
                            )}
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
                            <p className="font-black text-lg text-blue-600 uppercase">{tickets.length > 0 ? tickets.map((t: any) => t.seatNumber).join(', ') : 'Belum Ada Kursi'}</p>
                          </div>
                        </div>

                        {booking.status === 'SUCCESS' && (
                          <div className="flex flex-wrap gap-3 mt-2">
                            <button className="flex-1 bg-black text-white px-6 py-3 rounded-xl font-black uppercase italic text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2">
                              <Download size={14}/> E-Ticket
                            </button>
                            <button 
                              onClick={() => router.push(`/refund/${booking.bookingCode}`)}
                              className="flex-1 bg-white border-2 border-black text-black px-6 py-3 rounded-xl font-black uppercase italic text-xs hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2"
                            >
                              <Ban size={14}/> Refund
                            </button>
                          </div>
                        )}
                        
                        {booking.status === 'PENDING' && (
                          <div className="mt-2 p-3 bg-yellow-100 border-2 border-yellow-400 rounded-xl flex items-center justify-between">
                            <p className="text-[10px] font-black uppercase text-yellow-800">Menunggu Pembayaran di Midtrans.</p>
                            {booking.paymentDetails?.redirect_url && (
                              <a href={booking.paymentDetails.redirect_url} className="text-[10px] font-black uppercase bg-black text-white px-3 py-1.5 rounded-lg hover:bg-yellow-500 hover:text-black">
                                Bayar Sekarang
                              </a>
                            )}
                          </div>
                        )}

                      </div>

                      <div className="w-full md:w-64 bg-yellow-400 p-6 flex flex-col items-center justify-center relative overflow-hidden">
                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-zinc-50 rounded-full border-r-4 border-black hidden md:block"></div>
                        <div className="bg-white p-3 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4">
                          {booking.bookingCode ? (
                            <QRCode value={booking.bookingCode} size={120} level="M" />
                          ) : (
                            <div className="w-30 h-30 bg-zinc-200 flex items-center justify-center font-bold text-xs text-zinc-400">NO CODE</div>
                          )}
                        </div>
                        <p className="text-center font-black text-[10px] uppercase tracking-widest text-black/70">
                          Scan QR ini saat<br/>boarding di terminal
                        </p>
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