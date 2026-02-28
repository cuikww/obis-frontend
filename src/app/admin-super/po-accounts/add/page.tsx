"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';

export default function AddPOPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Variabel disesuaikan dengan backend: contactNumber
  const [form, setForm] = useState({ 
    name: '', 
    contactNumber: '', 
    address: '', 
    description: '' 
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await poApi.createPO(form);
      alert("Mitra PO berhasil ditambahkan!");
      router.push("/admin-super/po-accounts");
    } catch (err) {
      alert("Gagal menambahkan mitra. Pastikan koneksi server aman.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <Link href="/admin-super/po-accounts" className="text-[11px] font-black uppercase underline tracking-widest mb-10 inline-block text-zinc-600 hover:text-black">
        ← Kembali ke Daftar
      </Link>
      
      <div className="bg-white border-4 border-black rounded-[40px] p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <h3 className="text-3xl font-black uppercase italic mb-10 border-b-8 border-yellow-400 inline-block">Registrasi Mitra</h3>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-700 tracking-wider">Nama PO</label>
              <input 
                type="text" required
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all"
                placeholder="CONTOH: PO LALO JAYA"
                onChange={(e) => setForm({...form, name: e.target.value})}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-700 tracking-wider">Nomor Kontak (WhatsApp)</label>
              <input 
                type="text" required
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all"
                placeholder="0812XXXXXXXX"
                onChange={(e) => setForm({...form, contactNumber: e.target.value})}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-700 tracking-wider">Alamat Kantor Pusat</label>
              <textarea 
                required rows={3}
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none"
                placeholder="JL. RAYA MATARAM NO. 99..."
                onChange={(e) => setForm({...form, address: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-black text-white font-black py-6 mt-4 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-xl uppercase tracking-[0.2em] disabled:opacity-50"
          >
            {loading ? "PROSES PENDAFTARAN..." : "SIMPAN MITRA BARU"}
          </button>
        </form>
      </div>
    </div>
  );
}