"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function AddPOPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });
  
  const [form, setForm] = useState({ name: '', contactNumber: '', address: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await poApi.createPO(form);
      setAlertConfig({
        isOpen: true,
        title: 'Registrasi Berhasil',
        message: 'Mitra PO telah berhasil ditambahkan.',
        type: 'success'
      });
      setTimeout(() => router.push("/admin-super/po-accounts"), 2000);
    } catch (err: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Registrasi Gagal',
        message: err.response?.data?.message || 'Gagal mendaftarkan mitra.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-2 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <Link href="/admin-super/po-accounts" className="group inline-flex items-center gap-2 text-[10px] md:text-[11px] font-black uppercase underline tracking-widest mb-6 md:mb-10 text-zinc-600 hover:text-black transition-all">
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Daftar
      </Link>
      
      <div className="bg-white border-4 border-black rounded-[24px] md:rounded-[40px] p-6 md:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <header className="mb-8 md:mb-10">
          <h3 className="text-2xl md:text-3xl font-black uppercase italic border-b-4 md:border-b-8 border-yellow-400 inline-block mb-2">Registrasi Mitra</h3>
          <p className="text-zinc-500 font-bold text-[9px] md:text-xs uppercase italic leading-tight">Pendaftaran Perusahaan Otobus Baru</p>
        </header>
        
        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          <div className="grid grid-cols-1 gap-6 md:gap-8">
            <div className="space-y-2">
              <label className="block text-[10px] md:text-[11px] font-black uppercase text-zinc-700 tracking-wider ml-1">Nama Resmi Perusahaan (PO)</label>
              <input type="text" required placeholder="CONTOH: PO SINAR JAYA" className="w-full px-4 py-3 md:px-6 md:py-5 bg-zinc-50 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all text-sm md:text-base" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] md:text-[11px] font-black uppercase text-zinc-700 tracking-wider ml-1">Kontak WhatsApp</label>
              <input type="text" required placeholder="0812..." className="w-full px-4 py-3 md:px-6 md:py-5 bg-zinc-50 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all text-sm md:text-base" value={form.contactNumber} onChange={(e) => setForm({...form, contactNumber: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] md:text-[11px] font-black uppercase text-zinc-700 tracking-wider ml-1">Alamat Kantor Pusat</label>
              <textarea required rows={3} placeholder="Alamat lengkap..." className="w-full px-4 py-3 md:px-6 md:py-5 bg-zinc-50 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all resize-none text-sm md:text-base" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-black text-white font-black py-4 md:py-6 mt-4 rounded-xl md:rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-lg uppercase text-xs md:text-sm tracking-[0.2em] disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95">
            {loading ? <><Loader2 className="animate-spin" size={18} /> Memproses</> : <><CheckCircle2 size={18} /> Simpan Data</>}
          </button>
        </form>
      </div>
    </div>
  );
}