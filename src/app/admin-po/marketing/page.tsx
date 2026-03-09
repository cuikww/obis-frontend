"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { marketingApi } from '@/features/admin-po/services/marketingApi';
import { Star, MessageCircle, AlertCircle, Send, Loader2 } from 'lucide-react';

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<'REVIEWS' | 'PROMO'>('REVIEWS');
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State untuk menyimpan teks balasan yang sedang diketik (berdasarkan ID Review)
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await marketingApi.getAdminReviews();
      setReviews(data || []);
    } catch (error) {
      console.error("Gagal mengambil data review:", error);
    } finally {
      setLoading(false);
    }
  };

  // Kalkulasi Statistik
  const stats = useMemo(() => {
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

    setIsSubmitting(id);
    try {
      await marketingApi.replyReview(id, replyText);
      alert("✅ Balasan berhasil dikirim!");
      // Kosongkan input dan muat ulang data
      setReplyInputs(prev => ({ ...prev, [id]: '' }));
      await fetchReviews();
    } catch (error: any) {
      alert(error.response?.data?.message || "Gagal mengirim balasan.");
    } finally {
      setIsSubmitting(null);
    }
  };

  return (
    <div className="p-10 space-y-8 font-sans bg-white min-h-screen text-black">
      
      {/* HEADER & TABS */}
      <header className="border-b-4 border-black pb-6">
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

      {activeTab === 'PROMO' ? (
        <div className="p-20 border-4 border-dashed border-zinc-300 rounded-[40px] text-center bg-zinc-50 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)]">
          <h3 className="font-black uppercase italic text-zinc-400 text-xl">Fitur Manajemen Promo</h3>
          <p className="font-bold text-zinc-400 mt-2">Segera Hadir di Iterasi Selanjutnya.</p>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in duration-500">
          
          {/* SUMMARY STATS (Gaya Neo-Brutalism adaptasi dari Lofi) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
            {/* Box Rata-rata Rating */}
            <div className="bg-zinc-950 text-white p-8 rounded-[30px] border-4 border-black flex justify-between items-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div>
                <h4 className="text-6xl font-black italic tracking-tighter">{stats.avg}</h4>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mt-1">Rating Rata-Rata</p>
              </div>
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={32} fill={i < Math.round(Number(stats.avg)) ? "currentColor" : "none"} className={i < Math.round(Number(stats.avg)) ? "text-yellow-400" : "text-zinc-700"} />
                ))}
              </div>
            </div>

            {/* Box Perlu Dibalas */}
            <div className="bg-white p-8 rounded-[30px] border-4 border-black flex justify-between items-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div>
                <h4 className="text-6xl font-black italic tracking-tighter text-red-600">{stats.needsReply}</h4>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mt-1">Perlu Dibalas</p>
              </div>
              <div className="w-16 h-16 bg-red-100 border-4 border-red-600 rounded-full flex items-center justify-center">
                <AlertCircle size={32} className="text-red-600" />
              </div>
            </div>
          </div>

          {/* LIST REVIEW */}
          <div className="space-y-6 max-w-4xl">
            {loading ? (
               <div className="py-20 text-center flex flex-col items-center border-4 border-dashed border-zinc-200 rounded-[30px]">
                 <Loader2 className="animate-spin text-yellow-500 mb-4" size={40} />
                 <p className="font-black uppercase italic text-zinc-400">Memuat Data Ulasan...</p>
               </div>
            ) : reviews.length === 0 ? (
               <div className="py-20 text-center border-4 border-black rounded-[30px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-zinc-50">
                 <p className="font-black uppercase italic text-zinc-400">Belum ada ulasan dari pelanggan.</p>
               </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-white border-4 border-black border-l-16 rounded-[30px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-all">
                  
                  {/* Header Review */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <h4 className="text-xl font-black uppercase italic tracking-tighter">{review.user?.name || "Pelanggan LaloBus"}</h4>
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1 bg-zinc-100 px-2 py-1 inline-block border-2 border-zinc-200 rounded-md">
                          Trip: {review.poBus?.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">{new Date(review.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                  </div>

                  {/* Bintang & Komentar Pelanggan */}
                  <div className="mb-4">
                    <div className="flex text-yellow-400 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={20} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "text-yellow-400" : "text-zinc-300"} />
                      ))}
                    </div>
                    <p className="font-bold text-sm text-zinc-700 leading-relaxed bg-zinc-50 p-4 border-2 border-dashed border-zinc-300 rounded-xl">
                      "{review.comment || <span className="italic text-zinc-400">Hanya memberikan rating tanpa komentar.</span>}"
                    </p>
                  </div>

                  {/* Balasan PO */}
                  {review.replyComment ? (
                    <div className="mt-6 bg-yellow-50 p-6 border-4 border-black rounded-2xl relative">
                      <div className="absolute -top-3 left-6 bg-yellow-400 border-2 border-black px-3 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        <MessageCircle size={12}/> Balasan Anda
                      </div>
                      <p className="font-bold text-sm text-black mt-2">
                        {review.replyComment}
                      </p>
                      <p className="text-[9px] font-black text-zinc-500 uppercase mt-2">Dibalas pada: {new Date(review.repliedAt).toLocaleDateString('id-ID')}</p>
                    </div>
                  ) : (
                    <div className="mt-6 bg-zinc-100 p-4 border-4 border-black rounded-2xl">
                      <textarea
                        rows={2}
                        placeholder="Tulis balasan profesional untuk pelanggan ini..."
                        value={replyInputs[review.id] || ''}
                        onChange={(e) => handleReplyChange(review.id, e.target.value)}
                        className="w-full p-4 border-2 border-black rounded-xl font-bold text-sm outline-none focus:bg-white resize-none"
                      />
                      <div className="flex justify-end mt-3">
                        <button
                          onClick={() => handleSendReply(review.id)}
                          disabled={isSubmitting === review.id || !replyInputs[review.id]?.trim()}
                          className="bg-black text-white px-6 py-3 rounded-xl font-black uppercase text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] disabled:opacity-50 flex items-center gap-2 active:translate-y-1 active:shadow-none"
                        >
                          {isSubmitting === review.id ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} 
                          Kirim Balasan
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