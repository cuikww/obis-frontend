"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { complaintApi} from '@/features/customer/services/complaintApi'
import { Complaint } from '@/features/customer/types';
import { ArrowLeft, Send, Loader2, List, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';

export default function CustomerComplaintsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'FORM' | 'HISTORY'>('FORM');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({ subject: '', description: '' });

  useEffect(() => {
    if (user && activeTab === 'HISTORY') {
      fetchMyComplaints();
    }
  }, [user, activeTab]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await complaintApi.create(form);
      alert("✅ Laporan berhasil dikirim! Admin akan segera meninjaunya.");
      setForm({ subject: '', description: '' });
      setActiveTab('HISTORY');
    } catch (error: any) {
      alert(error.response?.data?.message || "Gagal mengirim laporan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans">
      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <Link href="/" className="text-2xl md:text-3xl font-black tracking-tighter italic uppercase hover:text-yellow-500 transition-colors">
          LaloBus
        </Link>
        <Link href="/" className="px-4 py-2.5 bg-white border-2 border-black rounded-xl font-black text-[10px] md:text-xs uppercase hover:bg-yellow-400 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
          <ArrowLeft size={16} /> Kembali
        </Link>
      </nav>

      <main className="max-w-4xl mx-auto p-6 md:p-10 space-y-8 mt-4">
        <header className="text-center space-y-2">
          <ShieldAlert size={48} className="mx-auto text-yellow-500 mb-4" />
          <h1 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">Pusat Bantuan</h1>
          <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Sampaikan Kendala atau Masukan Anda</p>
        </header>

        <div className="flex justify-center gap-4 border-b-4 border-zinc-200 pb-4">
          <button 
            onClick={() => setActiveTab('FORM')}
            className={`px-6 py-3 font-black uppercase text-sm rounded-xl transition-all border-2 ${activeTab === 'FORM' ? 'bg-black text-white border-black shadow-[4px_4px_0px_0px_rgba(250,204,21,1)]' : 'bg-white border-transparent text-zinc-500 hover:border-black'}`}
          >
            Kirim Laporan
          </button>
          <button 
            onClick={() => setActiveTab('HISTORY')}
            className={`px-6 py-3 font-black uppercase text-sm rounded-xl transition-all border-2 flex items-center gap-2 ${activeTab === 'HISTORY' ? 'bg-black text-white border-black shadow-[4px_4px_0px_0px_rgba(250,204,21,1)]' : 'bg-white border-transparent text-zinc-500 hover:border-black'}`}
          >
            <List size={18}/> Riwayat Saya
          </button>
        </div>

        {activeTab === 'FORM' ? (
          <div className="bg-white border-4 border-black p-8 md:p-10 rounded-[40px] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in slide-in-from-left">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Subjek Laporan</label>
                <input 
                  type="text" required minLength={5}
                  value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                  placeholder="Contoh: Kesulitan saat proses Refund"
                  className="w-full p-4 border-4 border-black rounded-2xl font-bold outline-none focus:bg-yellow-50 transition-all"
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
                className="w-full bg-black text-white py-5 rounded-2xl font-black uppercase italic shadow-[8px_8px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 active:shadow-none flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin"/> : <Send size={20}/>} Kirim Laporan Sekarang
              </button>
              {!user && <p className="text-center text-xs font-bold text-red-500 mt-2 uppercase">Anda harus Login terlebih dahulu.</p>}
            </form>
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-right">
            {loading ? (
              <div className="py-20 text-center font-black animate-pulse uppercase text-zinc-400">Sinkronisasi Data...</div>
            ) : complaints.length === 0 ? (
              <div className="p-16 bg-white border-4 border-dashed border-zinc-300 rounded-[40px] text-center">
                <ShieldAlert size={40} className="mx-auto text-zinc-300 mb-4" />
                <p className="font-black text-zinc-400 uppercase italic">Anda belum pernah membuat laporan.</p>
              </div>
            ) : (
              complaints.map(c => (
                <div key={c.id} className="bg-white border-4 border-black rounded-3xl p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-2 h-full ${c.status === 'RESOLVED' ? 'bg-green-500' : c.status === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                  
                  <div className="pl-4">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                      <h3 className="text-xl font-black uppercase tracking-tight">{c.subject}</h3>
                      <span className={`px-4 py-1.5 rounded-full border-2 border-black text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                        c.status === 'RESOLVED' ? 'bg-green-400' : c.status === 'IN_PROGRESS' ? 'bg-blue-400 text-white' : 'bg-white'
                      }`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <p className="text-sm font-bold text-zinc-600 bg-zinc-50 p-4 border-2 border-black rounded-xl mb-4">{c.description}</p>
                    
                    {c.adminResponse ? (
                      <div className="bg-yellow-50 border-4 border-yellow-400 p-5 rounded-2xl relative mt-6">
                        <div className="absolute -top-3 left-4 bg-yellow-400 border-2 border-black px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest">Respon Admin</div>
                        <p className="text-sm font-bold text-black mt-2 leading-relaxed">{c.adminResponse}</p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase text-zinc-400 mt-6 tracking-widest border-t-2 border-zinc-100 pt-4">
                        <Clock size={14}/> Belum ada tanggapan dari tim Admin.
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}