"use client";
import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { Loader2, ArrowLeft, Save } from 'lucide-react';

export default function EditPOPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [form, setForm] = useState({
    name: '',
    contactNumber: '',
    address: '',
    description: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await poApi.getOnePO(id as string);
        setForm({
          name: data.name,
          contactNumber: data.contactNumber,
          address: data.address,
          description: data.description || ''
        });
      } catch (err) {
        alert("Gagal memuat data mitra.");
        router.push("/admin-super/po-accounts");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await poApi.updatePO(id as string, form);
      alert("Profil Perusahaan berhasil diperbarui!");
      router.push("/admin-super/po-accounts");
    } catch (err) {
      alert("Gagal memperbarui data. Cek kembali format nomor telepon.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center font-black uppercase italic text-zinc-400 animate-pulse">
      <Loader2 className="animate-spin mr-3" /> Sinkronisasi LaloBus...
    </div>
  );

  return (
    <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link href="/admin-super/po-accounts" className="group flex items-center gap-2 text-xs font-black uppercase underline tracking-widest text-zinc-700 hover:text-black transition-all">
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Batal & Kembali
      </Link>

      <div className="bg-white border-4 border-black rounded-[40px] p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <header className="mb-10">
          <h3 className="text-3xl font-black uppercase italic border-b-8 border-yellow-400 inline-block mb-2">Edit Profil Mitra</h3>
          <p className="text-zinc-500 font-bold text-xs uppercase tracking-tighter italic">Informasi Legalitas & Kontak Perusahaan Otobus</p>
        </header>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 gap-8">
            {/* NAMA PERUSAHAAN */}
            <div>
              <label className="block text-[10px] font-black uppercase mb-3 text-zinc-800 tracking-wider">Nama Resmi Perusahaan (PO)</label>
              <input 
                type="text" 
                value={form.name} 
                required
                placeholder="CONTOH: PO JAYA UTAMA"
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all placeholder:text-zinc-300"
                onChange={(e) => setForm({...form, name: e.target.value})}
              />
            </div>

            {/* NOMOR KONTAK */}
            <div>
              <label className="block text-[10px] font-black uppercase mb-3 text-zinc-800 tracking-wider">Nomor Kontak Operasional (WhatsApp)</label>
              <input 
                type="text" 
                value={form.contactNumber} 
                required
                placeholder="08123456789"
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all placeholder:text-zinc-300"
                onChange={(e) => setForm({...form, contactNumber: e.target.value})}
              />
            </div>

            {/* ALAMAT */}
            <div>
              <label className="block text-[10px] font-black uppercase mb-3 text-zinc-800 tracking-wider">Alamat Kantor Pusat</label>
              <textarea 
                value={form.address} 
                required 
                rows={3}
                placeholder="JL. RAYA MATARAM - LOMBOK NO. 12..."
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all placeholder:text-zinc-300"
                onChange={(e) => setForm({...form, address: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-6 border-t-4 border-zinc-100 flex items-center gap-4">
            <button 
              type="submit" 
              disabled={isSaving}
              className="flex-1 bg-black text-white font-black py-6 rounded-2xl text-sm uppercase tracking-[0.3em] hover:bg-yellow-400 hover:text-black transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {isSaving ? "MENYIMPAN..." : "SIMPAN PERUBAHAN PROFIL"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}