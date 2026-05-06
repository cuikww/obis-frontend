"use client";
import React, { useEffect, useState } from 'react';
import { withdrawalApi } from '@/features/withdrawal/services/withdrawalApi';
import { WalletCards, Plus, Loader2, CheckCircle2, Clock, XCircle, Landmark } from 'lucide-react';
import { format } from 'date-fns';
import AlertModal from '@/components/ui/AlertModal';

export default function PoWithdrawalPage() {
  const [balance, setBalance] = useState(0);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ amount: '', bankName: '', accountNumber: '', accountHolderName: '' });
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await withdrawalApi.getAll();
      setBalance(res.balance || 0);
      setWithdrawals(res.withdrawals || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(formData.amount) > balance) return setAlertConfig({ isOpen: true, title: 'Ditolak', message: 'Saldo tidak mencukupi.', type: 'error' });
    if (Number(formData.amount) < 50000) return setAlertConfig({ isOpen: true, title: 'Ditolak', message: 'Minimal penarikan Rp 50.000', type: 'error' });

    setIsSubmitting(true);
    try {
      await withdrawalApi.create({ ...formData, amount: Number(formData.amount) });
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Pengajuan berhasil dikirim ke Super Admin.', type: 'success' });
      setIsModalOpen(false);
      setFormData({ amount: '', bankName: '', accountNumber: '', accountHolderName: '' });
      loadData();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: err.response?.data?.message || 'Terjadi kesalahan.', type: 'error' });
    } finally { setIsSubmitting(false); }
  };

  const handleConfirm = async (id: string) => {
    if (!confirm("Pastikan dana sudah benar-benar masuk ke rekening Anda. Lanjutkan?")) return;
    try {
      await withdrawalApi.confirm(id);
      setAlertConfig({ isOpen: true, title: 'Selesai', message: 'Pencairan dana telah dikonfirmasi selesai.', type: 'success' });
      loadData();
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal mengonfirmasi.', type: 'error' });
    }
  };

  return (
    <div className="p-4 md:p-10 min-h-screen bg-zinc-50 font-sans text-black space-y-8">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <header className="border-b-4 border-black pb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter">Pencairan Dana</h1>
          <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest mt-2">Tarik Saldo Penjualan Tiket</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* WIDGET SALDO */}
        <div className="md:col-span-5 bg-yellow-400 border-4 border-black p-8 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
          <WalletCards size={100} className="absolute -bottom-6 -right-4 opacity-10 text-black" />
          <h3 className="text-xs font-black uppercase tracking-widest mb-2">Total Saldo Bisa Ditarik</h3>
          <p className="text-4xl md:text-5xl font-black italic tracking-tighter truncate">Rp {balance.toLocaleString('id-ID')}</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mt-8 w-full bg-black text-white py-4 rounded-xl font-black uppercase text-sm hover:bg-zinc-800 transition-all flex justify-center items-center gap-2 active:translate-y-1"
          >
            <Plus size={18} /> Ajukan Penarikan
          </button>
        </div>

        {/* TABEL RIWAYAT */}
        <div className="md:col-span-7 bg-white border-4 border-black p-6 rounded-[2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h3 className="text-lg font-black uppercase italic mb-6 border-b-2 border-zinc-100 pb-4 flex items-center gap-2">
            <Clock size={20}/> Riwayat Pengajuan
          </h3>
          <div className="max-h-[500px] overflow-y-auto pr-2 space-y-4">
            {loading ? (
              <div className="py-10 text-center animate-pulse font-black uppercase text-zinc-300">Memuat Riwayat...</div>
            ) : withdrawals.length === 0 ? (
              <div className="py-10 text-center font-black uppercase text-zinc-300 italic border-4 border-dashed border-zinc-200 rounded-2xl">Belum ada riwayat penarikan</div>
            ) : (
              withdrawals.map((w) => (
                <div key={w.id} className="p-5 border-2 border-black rounded-2xl bg-zinc-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-yellow-50 transition-colors">
                  <div>
                    <p className="font-black text-lg">Rp {Number(w.amount).toLocaleString('id-ID')}</p>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase mt-1 flex items-center gap-1">
                      <Landmark size={12}/> {w.bankName} - {w.accountNumber} ({w.accountHolderName})
                    </p>
                    <p className="text-[9px] font-black text-zinc-400 mt-2 uppercase">{format(new Date(w.createdAt), 'dd MMM yyyy HH:mm')}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                      w.status === 'COMPLETED' ? 'bg-green-400' :
                      w.status === 'PROCESSED' ? 'bg-blue-400 text-white' :
                      w.status === 'REJECTED' ? 'bg-red-500 text-white' : 'bg-yellow-400'
                    }`}>
                      {w.status}
                    </span>
                    {w.status === 'PROCESSED' && (
                      <button onClick={() => handleConfirm(w.id)} className="w-full sm:w-auto bg-black text-white px-4 py-2 rounded-lg text-[9px] font-black uppercase hover:bg-green-500 transition-all flex items-center justify-center gap-1">
                        <CheckCircle2 size={12}/> Konfirmasi Terima
                      </button>
                    )}
                    {w.status === 'PROCESSED' && w.proofUrl && (
                      <a href={w.proofUrl} target="_blank" rel="noopener noreferrer" className="text-[9px] font-bold text-blue-600 hover:underline">Lihat Bukti Transfer</a>
                    )}
                    {w.status === 'REJECTED' && (
                      <p className="text-[9px] text-red-500 font-bold max-w-[150px] text-right truncate" title={w.rejectionReason}>Alasan: {w.rejectionReason}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* MODAL PENGAJUAN */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[2rem] w-full max-w-lg shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden animate-in zoom-in">
            <header className="bg-yellow-400 p-6 border-b-4 border-black">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">Form Penarikan Dana</h3>
            </header>
            <form onSubmit={handleSubmit} className="p-8 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500">Nominal Penarikan (Rp)</label>
                <input required type="number" max={balance} min={50000} value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full p-4 border-2 border-black rounded-xl font-black text-xl outline-none focus:bg-yellow-50" placeholder="Contoh: 1000000" />
                <p className="text-[9px] font-bold text-zinc-400 text-right uppercase">Maks: Rp {balance.toLocaleString('id-ID')}</p>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500">Nama Bank</label>
                <input required type="text" value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} className="w-full p-3 border-2 border-black rounded-xl font-bold text-sm uppercase outline-none focus:bg-yellow-50" placeholder="BCA / Mandiri / BNI" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500">Nomor Rekening</label>
                <input required type="text" value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} className="w-full p-3 border-2 border-black rounded-xl font-bold text-sm outline-none focus:bg-yellow-50" placeholder="1234567890" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-zinc-500">Nama Pemilik Rekening</label>
                <input required type="text" value={formData.accountHolderName} onChange={e => setFormData({...formData, accountHolderName: e.target.value})} className="w-full p-3 border-2 border-black rounded-xl font-bold text-sm uppercase outline-none focus:bg-yellow-50" placeholder="Sesuai Buku Tabungan" />
              </div>

              <div className="flex justify-end gap-3 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-black uppercase text-[10px] text-zinc-500 hover:text-black">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-black text-white px-8 py-3 rounded-xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:bg-yellow-400 hover:text-black transition-all">
                  {isSubmitting ? <Loader2 className="animate-spin mx-auto" size={18}/> : 'Kirim Pengajuan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}