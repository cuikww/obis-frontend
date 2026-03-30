"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { complaintApi } from '@/features/customer/services/complaintApi';
import { Complaint } from '@/features/customer/types';
import { 
  ArrowLeft, Send, Loader2, ShieldAlert, Clock, 
  Home, User, MessageSquare, Ticket, LogOut, Menu, X 
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function CustomerComplaintsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);
  
  // STATE UNTUK MOBILE MENU
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<'FORM' | 'HISTORY'>('FORM');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '' });

  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ 
    isOpen: false, title: '', message: '', type: 'info' 
  });

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (activeTab === 'HISTORY') {
      fetchMyComplaints();
    }
  }, [user, activeTab, isHydrated, router]);

  const fetchMyComplaints = async () => {
    setLoading(true);
    try {
      const data = await complaintApi.getMyComplaints();
      setComplaints(data);
    } catch (error) {
      console.error('Gagal mengambil riwayat:', error);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    try {
      await complaintApi.create(form);
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Laporan berhasil dikirim! Admin akan segera meninjaunya.', type: 'success' });
      setForm({ subject: '', description: '' });
      setActiveTab('HISTORY');
    } catch (error: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: error.response?.data?.message || 'Gagal mengirim laporan.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isHydrated || !user) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center"><Loader2 className="animate-spin text-yellow-500" size={40} /></div>;

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col relative overflow-x-hidden">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      {/* OVERLAY (BACKDROP) SAAT MENU MOBILE TERBUKA */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-[60] md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-4 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2 md:gap-4">
          {/* Tombol Hamburger (Mobile Only) */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 md:hidden hover:bg-zinc-100 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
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
          <button onClick={handleLogout} className="px-3 py-2 md:px-4 md:py-2.5 bg-white text-red-600 border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase hover:bg-red-500 hover:text-white transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 active:translate-y-1">
            <LogOut size={16} /> <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </nav>

      <div className="flex flex-1">
        {/* SIDEBAR: Slide-in di Mobile, Sticky di Desktop */}
        <aside className={`
          fixed md:sticky top-0 md:top-20 left-0 h-screen md:h-[calc(100vh-5rem)] 
          w-72 bg-white border-r-4 border-black py-8 z-[70]
          transition-transform duration-300 ease-in-out
          ${isMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="px-6 mb-6 flex justify-between items-center">
            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Menu Akun</p>
            <button onClick={() => setIsMenuOpen(false)} className="md:hidden p-1 bg-zinc-100 border-2 border-black rounded-md">
              <X size={16}/>
            </button>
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
                ${pathname === item.path 
                  ? 'bg-yellow-400 border-r-8 border-black font-black italic text-sm' 
                  : 'text-zinc-500 hover:text-black hover:bg-zinc-50'}`}
              >
                <item.icon size={18} /> {item.name}
              </Link>
            ))}
          </nav>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-4 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto space-y-6 md:y-8">
            <header className="text-left">
              <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-2">Pusat Bantuan</h2>
              <p className="text-zinc-500 font-bold uppercase text-[9px] md:text-[10px] tracking-[0.2em] ml-3">Sampaikan Kendala atau Masukan Anda</p>
            </header>

            <div className="flex gap-4 border-b-4 border-zinc-200 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => setActiveTab('FORM')} 
                className={`pb-3 px-2 font-black uppercase text-xs md:text-sm whitespace-nowrap transition-all border-b-4 -mb-1 ${activeTab === 'FORM' ? 'border-black text-black' : 'border-transparent text-zinc-400'}`}
              >
                Kirim Laporan
              </button>
              <button 
                onClick={() => setActiveTab('HISTORY')} 
                className={`pb-3 px-2 font-black uppercase text-xs md:text-sm whitespace-nowrap transition-all border-b-4 -mb-1 ${activeTab === 'HISTORY' ? 'border-black text-black' : 'border-transparent text-zinc-400'}`}
              >
                Riwayat Saya
              </button>
            </div>

            {activeTab === 'FORM' ? (
              <div className="bg-white border-4 border-black p-6 md:p-10 rounded-[30px] md:rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in slide-in-from-left">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Subjek Laporan</label>
                    <input 
                      type="text" required minLength={5}
                      value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                      placeholder="Contoh: Kesulitan saat proses Refund"
                      className="w-full p-4 border-4 border-black rounded-2xl font-bold outline-none focus:bg-yellow-50 transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Detail Deskripsi Kejadian</label>
                    <textarea 
                      required minLength={10} rows={6}
                      value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                      placeholder="Ceritakan sedetail mungkin kendala yang Anda alami..."
                      className="w-full p-4 border-4 border-black rounded-2xl font-bold outline-none focus:bg-yellow-50 transition-all resize-none text-sm"
                    />
                  </div>
                  <button 
                    type="submit" disabled={isSubmitting || !user}
                    className="w-full bg-black text-white py-4 md:py-5 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 active:shadow-none flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <Send size={20}/>} 
                    <span className="text-sm">Kirim Laporan Sekarang</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-right">
                {loading ? (
                  <div className="py-20 text-center font-black animate-pulse uppercase text-zinc-400">Sinkronisasi Data...</div>
                ) : complaints.length === 0 ? (
                  <div className="p-10 md:p-16 bg-white border-4 border-dashed border-zinc-300 rounded-[30px] md:rounded-[40px] text-center">
                    <ShieldAlert size={40} className="mx-auto text-zinc-300 mb-4" />
                    <p className="font-black text-zinc-400 uppercase italic text-sm">Anda belum pernah membuat laporan.</p>
                  </div>
                ) : (
                  <div className="space-y-6 pb-10">
                    {complaints.map(c => (
                      <div key={c.id} className="bg-white border-4 border-black rounded-[25px] md:rounded-3xl p-5 md:p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-2 h-full ${c.status === 'RESOLVED' ? 'bg-green-500' : c.status === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                        
                        <div className="pl-2 md:pl-4">
                          <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                            <h3 className="text-lg md:text-xl font-black uppercase tracking-tight truncate max-w-[200px] md:max-w-none">{c.subject}</h3>
                            <span className={`px-3 py-1 rounded-full border-2 border-black text-[8px] md:text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                              c.status === 'RESOLVED' ? 'bg-green-400' : c.status === 'IN_PROGRESS' ? 'bg-blue-400 text-white' : 'bg-white'
                            }`}>
                              {c.status.replace('_', ' ')}
                            </span>
                          </div>
                          
                          <p className="text-xs md:text-sm font-bold text-zinc-600 bg-zinc-50 p-3 md:p-4 border-2 border-black rounded-xl mb-4 leading-relaxed">{c.description}</p>
                          
                          {c.adminResponse ? (
                            <div className="bg-yellow-50 border-4 border-yellow-400 p-4 md:p-5 rounded-2xl relative mt-6">
                              <div className="absolute -top-3 left-4 bg-yellow-400 border-2 border-black px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Respon Admin</div>
                              <p className="text-xs md:text-sm font-bold text-black mt-2 leading-relaxed">{c.adminResponse}</p>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase text-zinc-400 mt-6 tracking-widest border-t-2 border-zinc-100 pt-4">
                              <Clock size={14}/> Belum ada tanggapan dari tim Admin.
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}