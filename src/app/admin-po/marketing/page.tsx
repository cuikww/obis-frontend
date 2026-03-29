"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { marketingApi } from '@/features/admin-po/services/marketingApi';
import { promoApi } from '@/features/admin-po/services/promoApi';
import { 
  Star, MessageCircle, AlertCircle, Send, Loader2, 
  TicketPercent, Plus, Calendar, Users, CheckCircle2 
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import AlertModal from '@/components/ui/AlertModal';

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<'PROMO' | 'REVIEWS'>('PROMO');
  
  // STATE ALERT CUSTOM
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  // STATE UNTUK REVIEWS
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [isSubmittingReply, setIsSubmittingReply] = useState<string | null>(null);

  // STATE UNTUK PROMO
  const [promos, setPromos] = useState<any[]>([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const [isSubmittingPromo, setIsSubmittingPromo] = useState(false);
  const [promoForm, setPromoForm] = useState({
    code: '',
    discountPercentage: 10,
    validUntil: '',
    usageLimit: 100
  });

  useEffect(() => {
    if (activeTab === 'REVIEWS' && reviews.length === 0) fetchReviews();
    if (activeTab === 'PROMO' && promos.length === 0) fetchPromos();
  }, [activeTab]);

  // --- LOGIKA REVIEWS ---
  const fetchReviews = async () => {
    try {
      setLoadingReviews(true);
      const data = await marketingApi.getAdminReviews();
      setReviews(data || []);
    } catch (error) {
      setAlertConfig({
        isOpen: true,
        title: 'Kesalahan',
        message: 'Gagal mengambil data ulasan pelanggan.',
        type: 'error'
      });
    } finally {
      setLoadingReviews(false);
    }
  };

  const reviewStats = useMemo(() => {
    if (reviews.length === 0) return { avg: 0, needsReply: 0 };
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avg = (totalRating / reviews.length).toFixed(1);
    const needsReply = reviews.filter(r => !r.replyComment).length;
    return { avg, needsReply };
  }, [reviews]);

  const handleReplyChange = (id: string, value: string) => {
    setReplyInputs(prev => ({ ...prev, [id]: value }));
  };

  const handleSendReply = async (id: string) => {
    const replyText = replyInputs[id];
    if (!replyText?.trim()) return;

    setIsSubmittingReply(id);
    try {
      await marketingApi.replyReview(id, replyText);
      setAlertConfig({
        isOpen: true,
        title: 'Balasan Terkirim',
        message: 'Balasan ulasan Anda telah berhasil dikirimkan.',
        type: 'success'
      });
      setReplyInputs(prev => ({ ...prev, [id]: '' }));
      await fetchReviews();
    } catch (error: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Gagal Mengirim',
        message: error.response?.data?.message || 'Terjadi kesalahan saat mengirim balasan.',
        type: 'error'
      });
    } finally {
      setIsSubmittingReply(null);
    }
  };

  // --- LOGIKA PROMO ---
  const fetchPromos = async () => {
    try {
      setLoadingPromos(true);
      const data = await promoApi.getAll();
      setPromos(data || []);
    } catch (error) {
      setAlertConfig({
        isOpen: true,
        title: 'Kesalahan',
        message: 'Gagal memuat daftar promo.',
        type: 'error'
      });
    } finally {
      setLoadingPromos(false);
    }
  };

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingPromo(true);
    try {
      const payload = {
        code: promoForm.code.toUpperCase().replace(/\s+/g, ''),
        discountPercentage: Number(promoForm.discountPercentage),
        validFrom: new Date().toISOString(), 
        validUntil: new Date(promoForm.validUntil).toISOString(),
        usageLimit: Number(promoForm.usageLimit)
      };
      await promoApi.create(payload);
      setAlertConfig({
        isOpen: true,
        title: 'Promo Berhasil',
        message: 'Kode promo baru telah berhasil diterbitkan.',
        type: 'success'
      });
      setPromoForm({ code: '', discountPercentage: 10, validUntil: '', usageLimit: 100 });
      fetchPromos();
    } catch (error: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Gagal Membuat Promo',
        message: error.response?.data?.message || 'Pastikan kode promo unik dan semua data valid.',
        type: 'error'
      });
    } finally {
      setIsSubmittingPromo(false);
    }
  };

  return (
    <div className="p-10 space-y-10 font-sans bg-white min-h-screen text-black">
      <AlertModal 
        {...alertConfig} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />

      {/* HEADER & TABS */}
      <header className="border-b-4 border-black pb-8 bg-white p-8 rounded-4xl shadow-sm">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-6">Marketing & Promosi</h2>
        <div className="flex gap-8">
          <button 
            onClick={() => setActiveTab('PROMO')} 
            className={`pb-2 text-sm font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'PROMO' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
          >
            Kode Promo
          </button>
          <button 
            onClick={() => setActiveTab('REVIEWS')} 
            className={`pb-2 text-sm font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'REVIEWS' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
          >
            Ulasan Pelanggan
          </button>
        </div>
      </header>

      {/* TAB PROMO */}
      {activeTab === 'PROMO' && (
        <div className="flex flex-col lg:flex-row gap-10 items-start animate-in fade-in duration-500">
          
          {/* KIRI: FORM CREATE PROMO */}
          <div className="w-full lg:w-80 bg-zinc-50 border-4 border-black rounded-4xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] shrink-0">
            <h3 className="font-black text-xl uppercase tracking-tighter mb-6 border-b-2 border-zinc-200 pb-4 flex items-center gap-2">
              <TicketPercent size={20} className="text-yellow-500"/> Buat Promo Baru
            </h3>
            
            <form onSubmit={handlePromoSubmit} className="space-y-6">
              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 mb-1 block">Kode Promo Unik</label>
                <input 
                  required type="text" placeholder="CONTOH: PROMO20"
                  value={promoForm.code} onChange={e => setPromoForm({...promoForm, code: e.target.value.toUpperCase()})}
                  className="w-full p-4 bg-white border-2 border-black rounded-xl font-black text-lg uppercase outline-none focus:bg-yellow-50 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 mb-1 block">Diskon (%)</label>
                  <input 
                    required type="number" min="1" max="100"
                    value={promoForm.discountPercentage} onChange={e => setPromoForm({...promoForm, discountPercentage: Number(e.target.value)})}
                    className="w-full p-4 bg-white border-2 border-black rounded-xl font-bold outline-none focus:bg-yellow-50"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 mb-1 block">Kuota Tiket</label>
                  <input 
                    required type="number" min="1"
                    value={promoForm.usageLimit} onChange={e => setPromoForm({...promoForm, usageLimit: Number(e.target.value)})}
                    className="w-full p-4 bg-white border-2 border-black rounded-xl font-bold outline-none focus:bg-yellow-50"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 mb-1 block">Berlaku Hingga</label>
                <input 
                  required type="date" 
                  value={promoForm.validUntil} onChange={e => setPromoForm({...promoForm, validUntil: e.target.value})}
                  className="w-full p-4 bg-white border-2 border-black rounded-xl font-bold text-sm outline-none focus:bg-yellow-50 cursor-pointer"
                />
              </div>

              <button 
                type="submit" disabled={isSubmittingPromo}
                className="w-full mt-4 bg-black text-white py-5 rounded-2xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2"
              >
                {isSubmittingPromo ? <Loader2 className="animate-spin" size={20}/> : <Plus size={20}/>} 
                Terbitkan Promo
              </button>
            </form>
          </div>

          {/* KANAN: DAFTAR PROMO */}
          <div className="flex-1 w-full bg-white border-4 border-black rounded-4xl overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-zinc-950 text-white font-black uppercase text-[10px] tracking-widest">
                  <tr>
                    <th className="px-8 py-6">Kode Promo</th>
                    <th className="px-8 py-6">Potongan</th>
                    <th className="px-8 py-6">Masa Berlaku</th>
                    <th className="px-8 py-6 text-center">Penggunaan</th>
                    <th className="px-8 py-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-zinc-100">
                  {loadingPromos ? (
                    <tr><td colSpan={5} className="py-20 text-center font-black text-zinc-300 uppercase italic animate-pulse">Sinkronisasi Data Promo...</td></tr>
                  ) : promos.length === 0 ? (
                    <tr><td colSpan={5} className="py-20 text-center font-bold text-zinc-400">Belum ada promo yang terdaftar.</td></tr>
                  ) : promos.map((promo) => {
                    const isExpired = new Date(promo.validUntil) < new Date();
                    const isFull = promo.usageCount >= promo.usageLimit;
                    const isActive = !isExpired && !isFull;

                    return (
                      <tr key={promo.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-8 py-6">
                          <span className="font-black text-sm uppercase bg-yellow-100 px-4 py-2 rounded-xl border-2 border-black">{promo.code}</span>
                        </td>
                        <td className="px-8 py-6 font-black text-2xl text-green-600">{promo.discountPercentage}%</td>
                        <td className="px-8 py-6 font-bold text-xs text-zinc-600">
                          <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-zinc-400"/>
                            s.d. {format(new Date(promo.validUntil), 'dd MMM yyyy', { locale: localeID })}
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <div className="flex items-center justify-center gap-2 font-black text-sm">
                            <Users size={14} className="text-zinc-400"/>
                            {promo.usageCount} <span className="text-zinc-400 text-[10px]">/ {promo.usageLimit}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                          {isActive ? (
                            <span className="bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full border-2 border-emerald-300 font-black text-[10px] uppercase">Aktif</span>
                          ) : (
                            <span className="bg-red-100 text-red-800 px-4 py-1.5 rounded-full border-2 border-red-300 font-black text-[10px] uppercase">
                              {isFull ? 'Kuota Habis' : 'Kedaluwarsa'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {activeTab === 'REVIEWS' && (
        <div className="space-y-10 animate-in fade-in duration-500">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl">
            <div className="bg-zinc-950 text-white p-10 rounded-4xl border-4 border-black flex justify-between items-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div>
                <h4 className="text-7xl font-black italic tracking-tighter">{reviewStats.avg}</h4>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mt-2">Peringkat Rata-Rata</p>
              </div>
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={40} fill={i < Math.round(Number(reviewStats.avg)) ? "currentColor" : "none"} className={i < Math.round(Number(reviewStats.avg)) ? "text-yellow-400" : "text-zinc-700"} />
                ))}
              </div>
            </div>

            <div className="bg-white p-10 rounded-4xl border-4 border-black flex justify-between items-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div>
                <h4 className="text-7xl font-black italic tracking-tighter text-red-600">{reviewStats.needsReply}</h4>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mt-2">Menunggu Balasan</p>
              </div>
              <div className="w-20 h-20 bg-red-100 border-4 border-red-600 rounded-full flex items-center justify-center">
                <AlertCircle size={40} className="text-red-600" />
              </div>
            </div>
          </div>

          <div className="space-y-8 max-w-5xl">
            {loadingReviews ? (
               <div className="py-24 text-center flex flex-col items-center border-4 border-dashed border-zinc-200 rounded-4xl">
                 <Loader2 className="animate-spin text-yellow-500 mb-4" size={48} />
                 <p className="font-black uppercase italic text-zinc-300">Mengambil Data Ulasan...</p>
               </div>
            ) : reviews.length === 0 ? (
               <div className="py-24 text-center border-4 border-black rounded-4xl shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] bg-zinc-50">
                 <p className="font-black uppercase italic text-zinc-400">Belum ada ulasan yang masuk.</p>
               </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-white border-4 border-black border-l-24 rounded-4xl p-10 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] hover:shadow-[14px_14px_0px_0px_rgba(0,0,0,1)] transition-all">
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div>
                        <h4 className="text-2xl font-black uppercase italic tracking-tighter">{review.user?.name || "Pelanggan LaloBus"}</h4>
                        <div className="flex items-center gap-3 mt-2">
                           <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-100 px-3 py-1.5 border-2 border-zinc-200 rounded-xl">
                             Armada: {review.poBus?.name}
                           </p>
                           <div className="flex text-yellow-400">
                             {[...Array(5)].map((_, i) => (
                               <Star key={i} size={18} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "text-yellow-400" : "text-zinc-300"} />
                             ))}
                           </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">{new Date(review.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="font-bold text-base text-zinc-700 leading-relaxed bg-zinc-50 p-6 border-2 border-dashed border-zinc-300 rounded-2xl">
                      "{review.comment || <span className="italic text-zinc-400 font-medium text-sm">Pengguna hanya memberikan penilaian bintang.</span>}"
                    </p>
                  </div>

                  {review.replyComment ? (
                    <div className="mt-8 bg-yellow-50 p-8 border-4 border-black rounded-3xl relative">
                      <div className="absolute -top-4 left-8 bg-yellow-400 border-2 border-black px-4 py-1.5 rounded-full text-[10px] font-black uppercase flex items-center gap-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                        <MessageCircle size={14}/> Tanggapan Anda
                      </div>
                      <p className="font-bold text-sm text-black mt-2">
                        {review.replyComment}
                      </p>
                      <p className="text-[9px] font-black text-zinc-500 uppercase mt-4">Tanggal Balasan: {new Date(review.repliedAt).toLocaleDateString('id-ID')}</p>
                    </div>
                  ) : (
                    <div className="mt-8 bg-zinc-100 p-6 border-4 border-black rounded-3xl">
                      <textarea
                        rows={2}
                        placeholder="Tulis balasan resmi Anda di sini..."
                        value={replyInputs[review.id] || ''}
                        onChange={(e) => handleReplyChange(review.id, e.target.value)}
                        className="w-full p-5 border-2 border-black rounded-2xl font-bold text-sm outline-none focus:bg-white resize-none shadow-inner"
                      />
                      <div className="flex justify-end mt-4">
                        <button
                          onClick={() => handleSendReply(review.id)}
                          disabled={isSubmittingReply === review.id || !replyInputs[review.id]?.trim()}
                          className="bg-black text-white px-8 py-4 rounded-2xl font-black uppercase text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] disabled:opacity-50 flex items-center gap-3 active:translate-y-1 active:shadow-none"
                        >
                          {isSubmittingReply === review.id ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />} 
                          Kirim Tanggapan
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}