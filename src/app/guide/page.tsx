"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, BookOpen, CreditCard, Ticket, ShieldAlert, 
  HelpCircle, ChevronDown, BusIcon, MapPin, CheckCircle2, MessageSquare
} from 'lucide-react';

// --- KOMPONEN BANTUAN UTAMA ---
export default function GuidePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'CARA_BELI' | 'REFUND' | 'FAQ'>('CARA_BELI');

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-black pb-20">
      
      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
           <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
             <ArrowLeft size={24}/>
           </button>
           <h1 className="text-xl md:text-2xl font-black tracking-tighter italic uppercase">LaloBus <span className="text-zinc-400">| Panduan</span></h1>
        </div>
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-yellow-400 border-2 border-black rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <HelpCircle size={16}/>
          <span className="font-black text-[10px] uppercase tracking-widest">Pusat Bantuan</span>
        </div>
      </nav>

      {/* HEADER HERO */}
      <header className="px-6 md:px-10 py-12 md:py-20 bg-zinc-950 text-white border-b-4 border-black flex flex-col items-center text-center">
        <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-4">Butuh Bantuan?</h2>
        <p className="text-sm md:text-base font-bold text-zinc-400 max-w-2xl">Baca panduan lengkap mengenai cara pemesanan, kebijakan pembatalan (refund), dan jawaban dari pertanyaan yang sering diajukan oleh penumpang LaloBus.</p>
      </header>

      {/* TABS KONTROL */}
      <div className="max-w-4xl mx-auto px-4 md:px-0 -mt-8 relative z-10">
        <div className="bg-white border-4 border-black rounded-3xl md:rounded-full p-2 flex flex-col md:flex-row gap-2 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <button 
            onClick={() => setActiveTab('CARA_BELI')}
            className={`flex-1 py-4 md:py-5 px-6 rounded-2xl md:rounded-full font-black uppercase text-xs md:text-sm flex items-center justify-center gap-2 transition-all ${activeTab === 'CARA_BELI' ? 'bg-yellow-400 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'hover:bg-zinc-100 text-zinc-500'}`}
          >
            <BookOpen size={18}/> Cara Pesan
          </button>
          <button 
            onClick={() => setActiveTab('REFUND')}
            className={`flex-1 py-4 md:py-5 px-6 rounded-2xl md:rounded-full font-black uppercase text-xs md:text-sm flex items-center justify-center gap-2 transition-all ${activeTab === 'REFUND' ? 'bg-black text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(255,255,255,0.5)]' : 'hover:bg-zinc-100 text-zinc-500'}`}
          >
            <ShieldAlert size={18}/> Aturan Refund
          </button>
          <button 
            onClick={() => setActiveTab('FAQ')}
            className={`flex-1 py-4 md:py-5 px-6 rounded-2xl md:rounded-full font-black uppercase text-xs md:text-sm flex items-center justify-center gap-2 transition-all ${activeTab === 'FAQ' ? 'bg-blue-500 text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'hover:bg-zinc-100 text-zinc-500'}`}
          >
            <MessageSquare size={18}/> Tanya Jawab
          </button>
        </div>
      </div>

      {/* KONTEN */}
      <main className="max-w-4xl mx-auto px-4 md:px-0 pt-16 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* --- TAB: CARA BELI --- */}
        {activeTab === 'CARA_BELI' && (
          <div className="space-y-8">
            <h3 className="text-3xl font-black uppercase italic border-l-8 border-yellow-400 pl-4 mb-8">Langkah Pembelian Tiket</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              {[
                { icon: <MapPin size={28}/>, color: 'bg-emerald-400', title: '1. Cari Rute', desc: 'Masukkan kota asal, kota tujuan, tanggal keberangkatan, dan jumlah penumpang pada halaman beranda LaloBus.' },
                { icon: <BusIcon size={28}/>, color: 'bg-blue-400', title: '2. Pilih Armada', desc: 'Bandingkan fasilitas, harga, dan waktu keberangkatan dari berbagai PO Bus. Klik pada nama terminal untuk melihat lokasi persisnya.' },
                { icon: <Ticket size={28}/>, color: 'bg-yellow-400', title: '3. Pilih Kursi & Identitas', desc: 'Tentukan posisi kursi Anda pada denah bus yang tersedia. Isi nama lengkap, nomor WhatsApp aktif, serta catatan Titik Jemput/Turun jika diperlukan.' },
                { icon: <CreditCard size={28}/>, color: 'bg-purple-400', title: '4. Pembayaran (Midtrans)', desc: 'Pilih metode pembayaran (Transfer Bank, VA, QRIS, e-Wallet). Selesaikan pembayaran dalam batas waktu 15 Menit.' },
                { icon: <CheckCircle2 size={28}/>, color: 'bg-green-400', title: '5. E-Tiket Terbit', desc: 'Setelah pembayaran sukses, E-Tiket Anda akan muncul di halaman "Riwayat Pesanan". Tunjukkan tiket ini kepada kondektur saat menaiki bus.' }
              ].map((step, idx) => (
                <div key={idx} className="bg-white border-4 border-black rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform">
                  <div className={`w-16 h-16 ${step.color} border-4 border-black rounded-2xl flex items-center justify-center text-white shrink-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}>
                    {step.icon}
                  </div>
                  <div>
                    <h4 className="text-xl font-black uppercase italic mb-2">{step.title}</h4>
                    <p className="text-sm font-bold text-zinc-600 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TAB: REFUND --- */}
        {activeTab === 'REFUND' && (
          <div className="space-y-8">
            <h3 className="text-3xl font-black uppercase italic border-l-8 border-black pl-4 mb-8">Kebijakan Pembatalan (Refund)</h3>
            
            <div className="bg-white border-4 border-black rounded-4xl p-8 md:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
              <ShieldAlert size={160} className="absolute -top-10 -right-10 text-zinc-100 rotate-12 z-0" />
              
              <div className="relative z-10 space-y-8">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 bg-black text-white border-2 border-black rounded-xl flex items-center justify-center font-black text-lg shrink-0 shadow-[2px_2px_0px_0px_rgba(250,204,21,1)]">1</div>
                  <div>
                    <h4 className="text-lg font-black uppercase mb-1">Batas Waktu Pengajuan</h4>
                    <p className="text-sm font-bold text-zinc-600">Pengajuan refund maksimal dilakukan <strong className="text-red-500">24 Jam</strong> sebelum waktu keberangkatan yang tertera di tiket. Kurang dari batas waktu tersebut, tiket hangus dan tidak dapat dibatalkan.</p>
                  </div>
                </div>
                
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 bg-black text-white border-2 border-black rounded-xl flex items-center justify-center font-black text-lg shrink-0 shadow-[2px_2px_0px_0px_rgba(250,204,21,1)]">2</div>
                  <div>
                    <h4 className="text-lg font-black uppercase mb-1">Potongan Biaya (Penalti)</h4>
                    <p className="text-sm font-bold text-zinc-600">Sesuai kebijakan operator, setiap pengajuan pembatalan akan dikenakan biaya penalti/potongan sebesar <strong className="text-black bg-yellow-400 px-2 py-0.5 border border-black">25%</strong> dari total harga dasar tiket.</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 bg-black text-white border-2 border-black rounded-xl flex items-center justify-center font-black text-lg shrink-0 shadow-[2px_2px_0px_0px_rgba(250,204,21,1)]">3</div>
                  <div>
                    <h4 className="text-lg font-black uppercase mb-1">Proses Pencairan Dana</h4>
                    <p className="text-sm font-bold text-zinc-600">Jika pengajuan disetujui oleh Admin PO Bus, dana akan ditransfer melalui Payment Gateway Midtrans (otomatis jika mendukung) atau ditransfer manual oleh pihak PO ke rekening yang Anda hubungi. Proses memakan waktu 1-3 hari kerja.</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 p-6 bg-red-50 border-4 border-red-500 rounded-3xl relative z-10 flex gap-4 items-center">
                <AlertCircleIcon className="text-red-500 shrink-0"/>
                <p className="text-xs font-black uppercase text-red-700 leading-relaxed">
                  Jika Anda membeli tiket promo (memasukkan kode kupon), jumlah yang dikembalikan adalah nominal final setelah diskon, bukan harga awal tiket.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB: FAQ --- */}
        {activeTab === 'FAQ' && (
          <div className="space-y-8">
            <h3 className="text-3xl font-black uppercase italic border-l-8 border-blue-500 pl-4 mb-8">Pertanyaan Seputar LaloBus</h3>
            <div className="space-y-4">
              <FaqAccordion 
                question="Apakah saya wajib mencetak (Print) E-Tiket saya?" 
                answer="Tidak perlu! Anda cukup menunjukkan E-Tiket (Kode Booking dan Nomor Kursi) yang ada di halaman Riwayat atau Email langsung dari Layar HP Anda kepada petugas/kondektur bus." 
              />
              <FaqAccordion 
                question="Bagaimana jika saya salah memilih titik jemput / turun?" 
                answer="Titik jemput dan turun bersifat Catatan Khusus untuk kondektur. Jika terjadi perubahan mendadak, harap segera menghubungi nomor HP Admin PO yang tertera di menu Detail Tiket sebelum bus berangkat." 
              />
              <FaqAccordion 
                question="Bisakah saya mengubah jadwal keberangkatan (Reschedule)?" 
                answer="Saat ini sistem LaloBus belum mendukung fitur Reschedule Otomatis. Anda harus melakukan Refund pada tiket lama Anda (dikenakan penalti 25%) dan memesan tiket baru untuk jadwal yang Anda inginkan." 
              />
              <FaqAccordion 
                question="Pembayaran saya gagal / expired, apakah kursi saya hangus?" 
                answer="Ya. Sistem mengamankan kursi Anda selama 15 menit. Jika pembayaran tidak diselesaikan dalam waktu tersebut, kursi akan dilepas kembali ke publik dan Anda harus mengulangi proses pencarian." 
              />
              <FaqAccordion 
                question="Di mana saya bisa melaporkan barang hilang / komplain layanan bus?" 
                answer="Anda dapat menggunakan fitur Komplain yang ada di Dashboard Anda. Tim LaloBus (Super Admin) akan meneruskan laporan tersebut kepada PO Bus terkait dan memantau status penyelesaiannya." 
              />
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

// --- KOMPONEN KECIL: ACCORDION FAQ ---
function FaqAccordion({ question, answer }: { question: string, answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white border-4 border-black rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden transition-all">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 text-left flex justify-between items-center hover:bg-yellow-50 transition-colors"
      >
        <span className="font-black uppercase text-sm md:text-base pr-4">{question}</span>
        <div className={`p-1 border-2 border-black rounded-full shrink-0 transition-transform ${isOpen ? 'bg-yellow-400 rotate-180' : 'bg-white'}`}>
          <ChevronDown size={18} />
        </div>
      </button>
      
      {/* Animasi Buka Tutup Konten */}
      <div className={`transition-all duration-300 ease-in-out px-6 border-black overflow-hidden ${isOpen ? 'max-h-96 pb-6 border-t-4 opacity-100' : 'max-h-0 py-0 opacity-0 border-t-0'}`}>
        <p className="font-bold text-sm text-zinc-600 leading-relaxed mt-4">
          {answer}
        </p>
      </div>
    </div>
  );
}

// Icon tambahan
function AlertCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
    </svg>
  )
}