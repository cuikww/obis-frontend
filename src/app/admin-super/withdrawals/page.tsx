"use client";
import React, { useEffect, useState } from 'react';
import { withdrawalApi } from '@/features/withdrawal/services/withdrawalApi';
import { WalletCards, Search, Loader2, UploadCloud, XCircle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase'; // Pastikan path supabase client Anda benar
import AlertModal from '@/components/ui/AlertModal';

export default function SuperAdminWithdrawalPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal States
  const [processData, setProcessData] = useState<any>(null); // Menyimpan data withdrawal yg sedang diproses
  const [rejectData, setRejectData] = useState<any>(null);
  
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await withdrawalApi.getAll();
      setWithdrawals(res); // Super Admin returns array directly
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const handleProcessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofFile) return setAlertConfig({ isOpen: true, title: 'Peringatan', message: 'Wajib unggah bukti transfer!', type: 'error' });

    setIsSubmitting(true);
    try {
      // 1. Upload ke Supabase Storage (Bucket: transfer-proofs)
      const fileExt = proofFile.name.split('.').pop();
      const fileName = `${processData.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('transfer-proofs').upload(fileName, proofFile);
      if (uploadError) throw new Error("Gagal mengunggah gambar bukti transfer.");

      const { data: urlData } = supabase.storage.from('transfer-proofs').getPublicUrl(fileName);
      
      // 2. Kirim URL ke Backend
      await withdrawalApi.process(processData.id, urlData.publicUrl);
      
      setAlertConfig({ isOpen: true, title: 'Selesai', message: 'Pencairan diproses. Menunggu konfirmasi Admin PO.', type: 'success' });
      setProcessData(null);
      setProofFile(null);
      loadData();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: err.message || 'Terjadi kesalahan.', type: 'error' });
    } finally { setIsSubmitting(false); }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReason) return;
    setIsSubmitting(true);
    try {
      await withdrawalApi.reject(rejectData.id, rejectReason);
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Pengajuan ditolak.', type: 'success' });
      setRejectData(null);
      setRejectReason("");
      loadData();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal menolak pengajuan.', type: 'error' });
    } finally { setIsSubmitting(false); }
  };

  const filteredData = withdrawals.filter(w => 
    w.poBus?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    w.bankName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 md:p-10 min-h-screen font-sans text-black space-y-8 pb-20">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <header className="border-b-4 border-black pb-6">
        <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter">Otorisasi Pencairan Dana</h1>
        <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest mt-2 flex items-center gap-2">
          <WalletCards size={14} className="text-yellow-500"/> Validasi Request Penarikan Saldo PO Mitra
        </p>
      </header>

      <div className="relative w-full max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
        <input 
          type="text" placeholder="Cari Nama PO atau Bank..." 
          value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-bold outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:translate-y-1 focus:shadow-none transition-all text-xs"
        />
      </div>

      <div className="bg-white border-4 border-black rounded-[2rem] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-widest border-b-4 border-black">
              <tr>
                <th className="p-6">Tanggal Request</th>
                <th className="p-6">Mitra PO</th>
                <th className="p-6">Detail Rekening Tujuan</th>
                <th className="p-6 text-right">Nominal Pencairan</th>
                <th className="p-6 text-center">Status & Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-4 divide-zinc-100">
              {loading ? (
                <tr><td colSpan={5} className="p-20 text-center animate-pulse font-black uppercase italic text-zinc-300">Menarik Data...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={5} className="p-20 text-center font-black uppercase italic text-zinc-300">Data pengajuan kosong.</td></tr>
              ) : filteredData.map(w => (
                <tr key={w.id} className="hover:bg-yellow-50 transition-colors">
                  <td className="p-6">
                    <p className="font-black text-xs uppercase">{format(new Date(w.createdAt), 'dd MMM yyyy')}</p>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase">{format(new Date(w.createdAt), 'HH:mm')} WITA</p>
                  </td>
                  <td className="p-6">
                    <p className="font-black uppercase text-sm">{w.poBus?.name}</p>
                  </td>
                  <td className="p-6">
                    <div className="bg-zinc-100 p-3 rounded-xl border-2 border-black inline-block">
                      <p className="text-[10px] font-black text-blue-600 uppercase mb-1">{w.bankName}</p>
                      <p className="font-black text-sm tracking-widest leading-none">{w.accountNumber}</p>
                      <p className="text-[9px] font-bold text-zinc-500 uppercase mt-1">A.N: {w.accountHolderName}</p>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <p className="font-black text-xl italic tracking-tighter">Rp {Number(w.amount).toLocaleString('id-ID')}</p>
                  </td>
                  <td className="p-6 text-center">
                    {w.status === 'PENDING' ? (
                      <div className="flex flex-col items-center gap-2">
                        <span className="px-3 py-1 bg-yellow-400 border-2 border-black rounded-full text-[9px] font-black uppercase shadow-sm">Menunggu Anda</span>
                        <div className="flex gap-2">
                          <button onClick={() => setProcessData(w)} className="bg-black text-white px-4 py-1.5 rounded-lg text-[9px] font-black uppercase hover:bg-green-500 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">Transfer</button>
                          <button onClick={() => setRejectData(w)} className="bg-white border-2 border-black text-black px-4 py-1.5 rounded-lg text-[9px] font-black uppercase hover:bg-red-500 hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Tolak</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                          w.status === 'COMPLETED' ? 'bg-green-400' :
                          w.status === 'PROCESSED' ? 'bg-blue-400 text-white' :
                          'bg-red-500 text-white'
                        }`}>
                          {w.status}
                        </span>
                        {w.proofUrl && <a href={w.proofUrl} target="_blank" rel="noopener noreferrer" className="text-[9px] font-bold text-blue-600 hover:underline">Lihat Bukti</a>}
                        {w.status === 'REJECTED' && <p className="text-[9px] text-red-500 font-bold max-w-[150px] truncate" title={w.rejectionReason}>Alasan: {w.rejectionReason}</p>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL PROSES TRANSFER */}
      {processData && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[2rem] w-full max-w-md shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden animate-in zoom-in">
            <header className="bg-yellow-400 p-6 border-b-4 border-black text-center">
              <h3 className="text-xl font-black uppercase italic tracking-tighter">Konfirmasi Transfer</h3>
            </header>
            <form onSubmit={handleProcessSubmit} className="p-8 space-y-6">
              <div className="bg-zinc-100 border-2 border-dashed border-zinc-300 p-4 rounded-2xl text-center">
                <p className="text-[10px] font-black uppercase text-zinc-500 mb-1">Transfer Ke</p>
                <p className="text-lg font-black uppercase text-blue-600 leading-none">{processData.bankName} - {processData.accountNumber}</p>
                <p className="text-xs font-bold uppercase mt-1">A.N: {processData.accountHolderName}</p>
                <p className="text-2xl font-black italic tracking-tighter mt-4">Rp {Number(processData.amount).toLocaleString('id-ID')}</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500">Unggah Bukti Transfer (Resi)</label>
                <input 
                  required type="file" accept="image/*"
                  onChange={e => setProofFile(e.target.files?.[0] || null)}
                  className="w-full p-3 border-2 border-black rounded-xl font-bold text-xs outline-none bg-zinc-50 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-yellow-400 file:text-black hover:file:bg-black hover:file:text-white transition-all cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => { setProcessData(null); setProofFile(null); }} className="px-4 py-3 font-black uppercase text-[10px] text-zinc-500 hover:text-black">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-black text-white px-8 py-3 rounded-xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:bg-green-500 transition-all flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16}/> : <><UploadCloud size={16}/> Proses Selesai</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TOLAK PENGAJUAN */}
      {rejectData && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[2rem] w-full max-w-sm shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden animate-in zoom-in">
            <header className="bg-red-500 text-white p-6 border-b-4 border-black flex items-center gap-2 justify-center">
              <XCircle size={20}/><h3 className="text-xl font-black uppercase italic tracking-tighter">Tolak Pengajuan</h3>
            </header>
            <form onSubmit={handleRejectSubmit} className="p-8 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500">Alasan Penolakan</label>
                <textarea 
                  required rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                  className="w-full p-4 border-2 border-black rounded-xl font-bold text-xs outline-none focus:bg-yellow-50 resize-none" 
                  placeholder="Contoh: Nomor rekening tidak valid..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => { setRejectData(null); setRejectReason(""); }} className="px-4 py-3 font-black uppercase text-[10px] text-zinc-500 hover:text-black">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-red-500 text-white px-8 py-3 rounded-xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-black transition-all flex items-center gap-2">
                  {isSubmitting ? <Loader2 className="animate-spin" size={16}/> : 'Konfirmasi Tolak'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}