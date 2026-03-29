"use client";
import React, { useEffect, useState } from 'react';
import { bookingApi } from '@/features/admin-po/services/bookingApi';
import { reportApi } from '@/features/admin-po/services/reportApi';
import { supabase } from '@/lib/supabase';
import { 
  CheckCircle, XCircle, Loader2, Ban, 
  Upload, Image as ImageIcon, Copy, X, FileText, Eye, History 
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function AdminRefundPage() {
  const [refundRequests, setRefundRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY'>('PENDING');

  // Modal State
  const [rejectModal, setRejectModal] = useState<{isOpen: boolean, bookingCode: string}>({ isOpen: false, bookingCode: '' });
  const [approveModal, setApproveModal] = useState<{isOpen: boolean, data: any}>({ isOpen: false, data: null });
  const [previewModal, setPreviewModal] = useState<{isOpen: boolean, url: string}>({ isOpen: false, url: '' }); // Untuk lihat bukti di riwayat
  
  const [rejectionReason, setRejectionReason] = useState('');
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ 
  isOpen: false, title: '', message: '', type: 'info' 
});
  useEffect(() => { 
    fetchRefundRequests(); 
  }, []);

  const fetchRefundRequests = async () => {
    try {
      setLoading(true);
      const data = await reportApi.getPoReport();
      // Filter semua data yang berkaitan dengan refund (Pending, Disetujui, Ditolak, dan Data Lama)
      const filtered = Array.isArray(data) 
        ? data.filter((b: any) => 
            ['REFUND_REQUESTED', 'REFUNDED', 'REFUND_REJECTED'].includes(b.status) || 
            (b.status === 'CANCELLED' && b.refundReason) 
          ) 
        : [];
      setRefundRequests(filtered);
    } catch (error) { 
      console.error("Error:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  const formatRupiah = (p: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(p || 0);
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  // Filter Data Berdasarkan Tab
  const pendingList = refundRequests.filter(req => req.status === 'REFUND_REQUESTED');
  const historyList = refundRequests.filter(req => 
    req.status === 'REFUNDED' || 
    req.status === 'REFUND_REJECTED' || 
    (req.status === 'CANCELLED' && req.refundReason)
  );

  // --- UPLOAD TANPA CROP ---
  const handleUploadOriginal = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Bersihkan nama file dari spasi agar URL aman
      const cleanFileName = file.name.replace(/\s+/g, '-').toLowerCase();
      const fileName = `proof-${Date.now()}-${cleanFileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('refund-proofs')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('refund-proofs').getPublicUrl(fileName);
      setProofUrl(data.publicUrl);
    } catch (err: any) {
  setAlertConfig({ isOpen: true, title: 'Kegagalan Unggah', message: 'Gagal mengunggah file: ' + err.message, type: 'error' });
}finally {
      setIsUploading(false);
    }
  };

  const handleConfirmApprove = async () => {
  if (!proofUrl) return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Wajib mengunggah bukti transfer sebelum menyetujui.', type: 'error' });
  setIsSubmitting(true);
  try {
    await bookingApi.processRefund(approveModal.data.bookingCode, { 
      decision: 'APPROVE', 
      proofUrl: proofUrl 
    });
    setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Pengajuan refund telah disetujui dan diproses.', type: 'success' });
    setApproveModal({ isOpen: false, data: null });
    setProofUrl(null);
    fetchRefundRequests();
  } catch (err: any) {
    setAlertConfig({ isOpen: true, title: 'Gagal', message: err.response?.data?.message || 'Gagal memproses pengembalian dana.', type: 'error' });
  } finally { 
    setIsSubmitting(false); 
  }
};

  const handleConfirmReject = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);
  try {
    await bookingApi.processRefund(rejectModal.bookingCode, { decision: 'REJECT', rejectionReason });
    setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Pengajuan refund telah ditolak.', type: 'success' });
    setRejectModal({ isOpen: false, bookingCode: '' });
    setRejectionReason('');
    fetchRefundRequests();
  } catch (err: any) {
    setAlertConfig({ isOpen: true, title: 'Gagal', message: err.response?.data?.message || 'Gagal memproses penolakan.', type: 'error' });
  } finally { 
    setIsSubmitting(false); 
  }
};

  return (
    <div className="p-10 space-y-8 font-sans bg-white min-h-screen text-black">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      {/* MODAL LIHAT BUKTI TRANSFER (Untuk Tab Riwayat) */}
      {previewModal.isOpen && (
        <div className="fixed inset-0 bg-black/95 z-200 flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full">
            <button onClick={() => setPreviewModal({isOpen: false, url: ''})} className="absolute -top-12 right-0 text-white flex items-center gap-2 hover:text-yellow-400 font-black uppercase text-sm">
              Tutup <X size={24}/>
            </button>
            <div className="border-8 border-black rounded-3xl overflow-hidden bg-zinc-100 flex justify-center">
              <img src={previewModal.url} alt="Bukti Transfer" className="max-h-[80vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}

      {/* MODAL REJECT */}
      {rejectModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 z-150 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[30px] w-full max-w-md p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in">
            <h3 className="text-2xl font-black uppercase italic mb-4">Tolak Refund</h3>
            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-zinc-500 block mb-2">Alasan Penolakan</label>
                <textarea 
                  required rows={3}
                  value={rejectionReason} onChange={e => setRejectionReason(e.target.value)}
                  placeholder="Misal: Melewati batas waktu 24 jam sebelum berangkat..."
                  className="w-full p-4 border-2 border-black rounded-xl font-bold text-sm outline-none resize-none focus:bg-yellow-50"
                />
              </div>
              <div className="flex gap-4 pt-4 border-t-2 border-zinc-200">
                <button type="button" onClick={() => setRejectModal({isOpen:false, bookingCode:''})} className="flex-1 font-black uppercase text-xs text-zinc-400 hover:text-black transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-red-600 text-white py-3 rounded-xl font-black uppercase text-xs border-2 border-black hover:bg-red-700 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex justify-center items-center gap-2 active:translate-y-1 active:shadow-none">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16}/> : 'Konfirmasi Tolak'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL APPROVE (UPLOAD BUKTI) */}
      {approveModal.isOpen && (
        <div className="fixed inset-0 bg-black/95 z-150 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-[40px] w-full max-w-xl shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in duration-300 overflow-hidden my-8">
            <header className="bg-green-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="font-black uppercase italic text-xl">Lampirkan Bukti Transfer</h3>
              <button onClick={() => { setApproveModal({isOpen: false, data: null}); setProofUrl(null); }} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all"><X size={20}/></button>
            </header>
            
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="bg-zinc-100 p-4 rounded-2xl border-2 border-black space-y-2">
                <p className="text-[10px] font-black uppercase text-zinc-500">Tujuan Transfer:</p>
                <p className="font-bold text-sm bg-white p-3 border-2 border-black rounded-lg select-all">
                  {approveModal.data?.refundReason}
                </p>
                <div className="flex justify-between items-center pt-2 mt-2 border-t-2 border-zinc-200">
                  <p className="text-[10px] font-black uppercase text-zinc-500">Nominal Dikembalikan (75%):</p>
                  <p className="text-xl font-black text-green-600 tracking-tighter">
                    {formatRupiah(approveModal.data?.totalAmount * 0.75)}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase text-zinc-500 flex items-center gap-2">
                  <FileText size={14}/> Bukti Transaksi (Portrait/Original)
                </label>
                
                {proofUrl ? (
                  <div className="relative border-4 border-black rounded-3xl overflow-hidden bg-zinc-100 group">
                    <img src={proofUrl} className="w-full h-auto max-h-300px object-contain mx-auto" alt="Bukti" />
                    <button onClick={() => setProofUrl(null)} className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"><X size={16}/></button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-48 border-4 border-dashed border-zinc-300 rounded-3xl cursor-pointer hover:bg-yellow-50 transition-all group">
                    {isUploading ? (
                        <Loader2 className="animate-spin text-yellow-500" size={40} />
                    ) : (
                        <>
                            <Upload size={40} className="text-zinc-300 group-hover:text-black transition-colors"/>
                            <p className="font-black uppercase text-[10px] mt-2">Pilih File Struk / Screenshot</p>
                        </>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleUploadOriginal} disabled={isUploading} />
                  </label>
                )}
              </div>

              <button 
                onClick={handleConfirmApprove}
                disabled={!proofUrl || isSubmitting}
                className={`w-full py-5 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all flex justify-center items-center gap-3 ${!proofUrl ? 'bg-zinc-200 text-zinc-400' : 'bg-black text-white hover:bg-green-500 hover:text-black active:translate-y-1 active:shadow-none'}`}
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : 'Selesaikan Refund'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER & TABS */}
      <header className="border-b-4 border-black pb-6">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-6">Manajemen Pembatalan</h2>
        
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('PENDING')}
            className={`pb-3 px-2 font-black uppercase text-sm tracking-widest transition-all border-b-4 -mb-6.5 flex items-center gap-2 ${activeTab === 'PENDING' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
          >
            Pengajuan Masuk <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px]">{pendingList.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('HISTORY')}
            className={`pb-3 px-2 font-black uppercase text-sm tracking-widest transition-all border-b-4 -mb-6.5 flex items-center gap-2 ${activeTab === 'HISTORY' ? 'border-black text-black' : 'border-transparent text-zinc-400 hover:text-black'}`}
          >
            <History size={16}/> Riwayat Proses
          </button>
        </div>
      </header>

      {/* RENDER KONTEN BERDASARKAN TAB */}
      {loading ? (
        <div className="py-20 text-center flex flex-col items-center">
          <Loader2 className="animate-spin text-black mb-4" size={40} />
          <p className="font-black uppercase text-zinc-400 tracking-widest">Memuat Data...</p>
        </div>
      ) : activeTab === 'PENDING' ? (
        
        // --- KONTEN TAB PENDING ---
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in fade-in duration-300">
          {pendingList.length === 0 ? (
             <div className="col-span-full py-20 border-4 border-dashed border-zinc-300 rounded-[40px] text-center bg-zinc-50">
               <CheckCircle size={48} className="mx-auto text-zinc-300 mb-4" />
               <p className="font-black uppercase italic text-zinc-400">Semua pengajuan refund sudah diproses.</p>
             </div>
          ) : pendingList.map((req) => (
            <div key={req.bookingCode} className="bg-white border-4 border-black rounded-[30px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="bg-yellow-400 border-2 border-black px-3 py-1 rounded font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">#{req.bookingCode}</span>
                  <h4 className="text-xl font-black uppercase italic mt-3 tracking-tighter">{req.user?.name || 'Pelanggan'}</h4>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1 tracking-widest">Tgl Pengajuan: {formatDate(req.refundRequestedAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase text-zinc-400 mb-1">Nilai Tiket Awal</p>
                  <p className="text-2xl font-black text-black tracking-tighter">{formatRupiah(req.totalAmount)}</p>
                </div>
              </div>

              <div className="bg-zinc-900 text-white p-5 rounded-2xl mb-6">
                 <p className="text-[8px] font-black uppercase text-zinc-400 mb-2 tracking-widest">Alasan & Rekening Pelanggan:</p>
                 <p className="font-bold text-sm leading-relaxed mb-4">{req.refundReason}</p>
                 <button 
  onClick={() => { 
    navigator.clipboard.writeText(req.refundReason); 
    setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data rekening telah disalin ke clipboard.', type: 'success' });
  }}
  className="flex items-center justify-center w-full gap-2 text-[10px] font-black uppercase bg-white text-black px-3 py-2.5 rounded-xl hover:bg-yellow-400 transition-all active:scale-95"
>
  <Copy size={14}/> Salin Nomor Rekening
</button>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setRejectModal({ isOpen: true, bookingCode: req.bookingCode })} className="flex-1 py-4 border-4 border-black rounded-2xl font-black uppercase italic hover:bg-red-500 hover:text-white transition-all text-xs active:translate-y-1">
                  Tolak
                </button>
                <button onClick={() => setApproveModal({ isOpen: true, data: req })} className="flex-2 py-4 bg-black text-white rounded-2xl font-black uppercase italic hover:bg-green-400 hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] transition-all flex items-center justify-center gap-2 active:translate-y-1 active:shadow-none text-xs">
                  Unggah Bukti & Setujui
                </button>
              </div>
            </div>
          ))}
        </div>

      ) : (

        // --- KONTEN TAB RIWAYAT ---
        <div className="grid grid-cols-1 gap-6 animate-in slide-in-from-right duration-300">
          {historyList.length === 0 ? (
             <div className="py-20 border-4 border-dashed border-zinc-300 rounded-[40px] text-center bg-zinc-50">
               <History size={48} className="mx-auto text-zinc-300 mb-4" />
               <p className="font-black uppercase italic text-zinc-400">Belum ada riwayat pemrosesan refund.</p>
             </div>
          ) : historyList.sort((a, b) => new Date(b.refundProcessedAt || b.updatedAt || 0).getTime() - new Date(a.refundProcessedAt || a.updatedAt || 0).getTime()).map((req) => {
            
            // Variabel untuk menyamakan data lama dengan data baru
            const isApproved = req.status === 'REFUNDED' || (req.status === 'CANCELLED' && !req.refundRejectionReason);
            
            return (
            <div key={req.bookingCode} className={`bg-white border-4 border-black rounded-[30px] p-6 md:p-8 flex flex-col lg:flex-row justify-between gap-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${isApproved ? 'border-l-16 border-l-green-400' : 'border-l-16 border-l-red-500'}`}>
              
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="bg-zinc-100 border-2 border-black px-3 py-1 rounded font-black text-[10px] uppercase">#{req.bookingCode}</span>
                  <span className={`px-3 py-1 border-2 border-black rounded-full font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${isApproved ? 'bg-green-400' : 'bg-red-500 text-white'}`}>
                    {isApproved ? 'Disetujui' : 'Ditolak'}
                  </span>
                </div>
                
                <div>
                  <h4 className="text-xl font-black uppercase italic tracking-tighter">{req.user?.name || 'Pelanggan'}</h4>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1 tracking-widest">
                    Diproses pada: {(req.refundProcessedAt || req.updatedAt) ? formatDate(req.refundProcessedAt || req.updatedAt) : '-'}
                  </p>
                </div>

                <div className="bg-zinc-50 p-4 border-2 border-dashed border-zinc-300 rounded-xl">
                  <p className="text-[8px] font-black uppercase text-zinc-400 mb-1">Alasan Pelanggan:</p>
                  <p className="font-bold text-xs text-zinc-700">{req.refundReason}</p>
                  
                  {req.status === 'REFUND_REJECTED' && (
                    <div className="mt-3 pt-3 border-t-2 border-zinc-200">
                      <p className="text-[8px] font-black uppercase text-red-500 mb-1">Alasan Penolakan Admin:</p>
                      <p className="font-bold text-xs text-black">{req.refundRejectionReason}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Rincian Finansial khusus untuk yang disetujui */}
              {isApproved && (
                <div className="w-full lg:w-80 bg-zinc-900 text-white p-6 rounded-2xl border-4 border-black shrink-0 flex flex-col justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)]">
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-xs font-bold text-zinc-400">
                      <span>Harga Awal</span>
                      <span>{formatRupiah(req.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-red-400">
                      <span>Penalti PO (25%)</span>
                      <span>- {formatRupiah(req.refundPenaltyAmount || (req.totalAmount * 0.25))}</span>
                    </div>
                    <div className="flex justify-between text-sm font-black border-t-2 border-zinc-700 pt-3">
                      <span className="text-green-400 uppercase">Total Dikembalikan</span>
                      <span className="text-green-400">{formatRupiah(req.refundedAmount || (req.totalAmount * 0.75))}</span>
                    </div>
                  </div>

                  {req.refundProofUrl ? (
                    <button 
                      onClick={() => setPreviewModal({ isOpen: true, url: req.refundProofUrl })}
                      className="w-full py-3 bg-white text-black rounded-xl font-black uppercase text-[10px] hover:bg-yellow-400 transition-all flex items-center justify-center gap-2 border-2 border-black"
                    >
                      <Eye size={14}/> Lihat Bukti Transfer
                    </button>
                  ) : (
                    <p className="text-center text-[10px] font-black uppercase text-zinc-500 italic">Tanpa Lampiran Bukti (Data Lama)</p>
                  )}
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}