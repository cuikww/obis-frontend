"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function AddPOPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // State form menggunakan contactNumber agar match dengan Backend
  const [form, setForm] = useState({ 
    name: '', 
    contactNumber: '', 
    address: '' 
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Pastikan payload yang dikirim adalah: { name, address, contactNumber }
      await poApi.createPO(form);
      
      alert("✅ Mitra PO berhasil ditambahkan ke sistem LaloBus!");
      router.push("/admin-super/po-accounts");
    } catch (err: any) {
      // Menampilkan pesan error asli dari NestJS jika ada (misal: "Nama PO sudah ada")
      const errorMsg = err.response?.data?.message || "Pastikan koneksi server aman.";
      alert(`❌ Gagal: ${errorMsg}`);
      console.error("Detail Error:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link href="/admin-super/po-accounts" className="group flex items-center gap-2 text-[11px] font-black uppercase underline tracking-widest mb-10 text-zinc-600 hover:text-black transition-all">
        <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Kembali ke Daftar Akun
      </Link>
      
      <div className="bg-white border-4 border-black rounded-[40px] p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <header className="mb-10">
          <h3 className="text-3xl font-black uppercase italic border-b-8 border-yellow-400 inline-block mb-2">Registrasi Mitra</h3>
          <p className="text-zinc-500 font-bold text-xs uppercase italic">Pendaftaran Perusahaan Otobus Baru di Ekosistem LaloBus</p>
        </header>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 gap-8">
            {/* NAMA PO */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-700 tracking-wider">Nama Resmi Perusahaan (PO)</label>
              <input 
                type="text" 
                required
                placeholder="CONTOH: PO SINAR JAYA"
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all placeholder:text-zinc-300"
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
              />
            </div>

            {/* NOMOR KONTAK - POINT OF FAILURE SEBELUMNYA */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-700 tracking-wider">Nomor Kontak WhatsApp (Aktif)</label>
              <input 
                type="text" 
                required
                placeholder="081234567890"
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all placeholder:text-zinc-300"
                value={form.contactNumber}
                onChange={(e) => setForm({...form, contactNumber: e.target.value})}
              />
              <p className="text-[9px] text-zinc-400 mt-2 font-bold uppercase italic">* Nomor ini akan digunakan untuk koordinasi aktivasi akun admin mitra.</p>
            </div>

            {/* ALAMAT */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-3 text-zinc-700 tracking-wider">Alamat Kantor Pusat</label>
              <textarea 
                required 
                rows={3}
                placeholder="JL. RAYA MANDALIKA NO. 100, MATARAM..."
                className="w-full px-6 py-5 bg-zinc-50 border-4 border-black rounded-2xl font-black focus:bg-yellow-50 outline-none transition-all placeholder:text-zinc-300"
                value={form.address}
                onChange={(e) => setForm({...form, address: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-black text-white font-black py-6 mt-4 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-xl uppercase tracking-[0.2em] disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Mendaftarkan Mitra...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={20} />
                <span>Simpan & Terbitkan Secret Key</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}