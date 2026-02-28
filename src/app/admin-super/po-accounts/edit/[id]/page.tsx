"use client";
import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';

export default function EditPOPage() {
  const router = useRouter();
  const { id } = useParams(); // Mengambil ID dari URL
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    description: ''
  });

  // 1. Ambil data lama saat halaman dibuka
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await poApi.getOnePO(id as string); // Kamu perlu fungsi getOnePO di api service
        setForm({
          name: data.name,
          email: data.email,
          phone: data.phone || '',
          address: data.address || '',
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
      alert("Perubahan berhasil disimpan!");
      router.push("/admin-super/po-accounts");
    } catch (err) {
      alert("Gagal memperbarui data.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="p-10 font-black uppercase italic animate-pulse">Memanggil Data LaloBus...</div>;

  return (
    <div className="max-w-3xl space-y-8">
      <Link href="/admin-super/po-accounts" className="text-xs font-black uppercase underline tracking-widest text-zinc-700 hover:text-black">
        ← Batal & Kembali
      </Link>

      <div className="bg-white border-4 border-black rounded-[40px] p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <h3 className="text-3xl font-black uppercase italic mb-10 border-b-8 border-yellow-400 inline-block">Edit Profil Mitra</h3>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-800 tracking-wider">Nama Perusahaan</label>
              <input 
                type="text" value={form.name} required
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all"
                onChange={(e) => setForm({...form, name: e.target.value})}
              />
            </div>
            {/* Input lainnya mengikuti pola yang sama */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-800 tracking-wider">Email Admin</label>
              <input 
                type="email" value={form.email} required
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black outline-none"
                onChange={(e) => setForm({...form, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-800 tracking-wider">Nomor Telepon</label>
              <input 
                type="text" value={form.phone} required
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black outline-none"
                onChange={(e) => setForm({...form, phone: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="submit" disabled={isSaving}
              className="w-full bg-black text-white font-black py-6 rounded-2xl text-sm uppercase tracking-[0.3em] hover:bg-yellow-400 hover:text-black transition-all shadow-xl disabled:opacity-50"
            >
              {isSaving ? "MENYIMPAN..." : "PERBARUI DATA MITRA"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}