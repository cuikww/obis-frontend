"use client";
import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { Loader2, ArrowLeft, Save } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function EditPOPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });
  
  const [form, setForm] = useState({ name: '', contactNumber: '', address: '', description: '' });

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await poApi.getOnePO(id as string);
        setForm({ name: data.name, contactNumber: data.contactNumber, address: data.address, description: data.description || '' });
      } catch (err) {
        setAlertConfig({ isOpen: true, title: 'Error', message: 'Gagal memuat data mitra.', type: 'error' });
      } finally { setLoading(false); }
    };
    loadData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await poApi.updatePO(id as string, form);
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data berhasil diperbarui.', type: 'success' });
      setTimeout(() => router.push("/admin-super/po-accounts"), 2000);
    } catch (err) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terjadi kesalahan sistem.', type: 'error' });
    } finally { setIsSaving(false); }
  };

  if (loading) return (
    <div className="flex flex-col h-96 items-center justify-center font-black uppercase italic text-zinc-400 animate-pulse text-sm">
      <Loader2 className="animate-spin mb-3" /> Sinkronisasi...
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-2 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      <Link href="/admin-super/po-accounts" className="group inline-flex items-center gap-2 text-[10px] md:text-xs font-black uppercase underline tracking-widest mb-6 md:mb-10 text-zinc-700 hover:text-black">
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Batal & Kembali
      </Link>

      <div className="bg-white border-4 border-black rounded-[24px] md:rounded-[40px] p-6 md:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <header className="mb-8 md:mb-10">
          <h3 className="text-2xl md:text-3xl font-black uppercase italic border-b-4 md:border-b-8 border-yellow-400 inline-block mb-2">Edit Mitra</h3>
          <p className="text-zinc-500 font-bold text-[9px] md:text-xs uppercase italic leading-tight">Pembaruan Informasi Perusahaan</p>
        </header>
        
        <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] md:text-[11px] font-black uppercase text-zinc-800 tracking-wider ml-1">Nama Perusahaan</label>
              <input type="text" value={form.name} required className="w-full px-4 py-3 md:px-6 md:py-5 bg-zinc-50 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-black focus:bg-yellow-50 outline-none text-sm md:text-base" onChange={(e) => setForm({...form, name: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] md:text-[11px] font-black uppercase text-zinc-800 tracking-wider ml-1">Kontak Operasional</label>
              <input type="text" value={form.contactNumber} required className="w-full px-4 py-3 md:px-6 md:py-5 bg-zinc-50 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-black focus:bg-yellow-50 outline-none text-sm md:text-base" onChange={(e) => setForm({...form, contactNumber: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] md:text-[11px] font-black uppercase text-zinc-800 tracking-wider ml-1">Alamat Pusat</label>
              <textarea value={form.address} required rows={3} className="w-full px-4 py-3 md:px-6 md:py-5 bg-zinc-50 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-black focus:bg-yellow-50 outline-none resize-none text-sm md:text-base" onChange={(e) => setForm({...form, address: e.target.value})} />
            </div>
          </div>

          <div className="pt-4 md:pt-6 border-t-2 md:border-t-4 border-zinc-100">
            <button type="submit" disabled={isSaving} className="w-full bg-black text-white font-black py-4 md:py-6 rounded-xl md:rounded-2xl text-xs md:text-sm uppercase tracking-[0.2em] hover:bg-yellow-400 hover:text-black transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95">
              {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}