"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { poApi } from '@/features/admin-po/services/poApi';
import { Building2, Mail, Phone, MapPin, Save, Loader2, AlertCircle, Camera, Lock } from 'lucide-react';

export default function POProfilePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error', msg: string} | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contactNumber: '',
    email: '',
    address: ''
  });

  useEffect(() => {
    const loadProfile = async () => {
      const poId = user?.poBusId;

      if (!poId) {
        setStatus({ type: 'error', msg: 'ID PO TIDAK DITEMUKAN. SILAKAN LOGIN ULANG.' });
        setLoading(false);
        return;
      }

      try {
        const data = await poApi.getProfile(poId);
        setFormData({
          name: data.name || '',
          description: data.description || 'Layanan bus terbaik di NTB.',
          contactNumber: data.contactNumber || '',
          email: data.email || user?.email || '', 
          address: data.address || ''
        });
      } catch (err: any) {
        setStatus({ 
          type: 'error', 
          msg: err.response?.status === 403 ? 'AKSES DITOLAK (403)' : 'GAGAL MEMUAT DATA' 
        });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.poBusId) return;

    setUpdating(true);
    setStatus(null);
    try {
      await poApi.updateProfile(user.poBusId, formData);
      setStatus({ type: 'success', msg: 'PROFIL BERHASIL DIPERBARUI!' });
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      setStatus({ type: 'error', msg: 'GAGAL MENYIMPAN PERUBAHAN.' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center font-black uppercase italic text-gray-400 animate-pulse">
      <Loader2 className="animate-spin mr-3 text-yellow-400" size={32} /> Sinkronisasi LaloBus...
    </div>
  );

  return (
    <div className="p-10 max-w-6xl mx-auto font-sans text-black">
      <header className="mb-10">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4">
          Profil Perusahaan Otobus
        </h2>
        <p className="text-gray-500 font-bold ml-6 mt-2 uppercase text-xs tracking-widest">Identitas Publik & Keamanan Akun</p>
      </header>

      {status && (
        <div className={`mb-8 p-4 border-4 border-black font-black uppercase italic flex items-center gap-3 animate-bounce ${status.type === 'success' ? 'bg-green-400' : 'bg-red-400'}`}>
          <AlertCircle size={20} /> {status.msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* SISI KIRI: LOGO & SECURITY */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border-4 border-black p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center">
            <div className="w-32 h-32 bg-gray-100 border-4 border-dashed border-gray-400 rounded-full mx-auto mb-6 flex items-center justify-center relative group">
              <span className="font-black text-gray-300 uppercase italic text-xs text-center px-4">LOGO PO</span>
              <button className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Camera size={24} />
              </button>
            </div>
            <button type="button" className="w-full py-3 border-2 border-black font-black uppercase text-xs hover:bg-yellow-400 transition-all rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              Ubah Logo
            </button>
          </div>

          <div className="bg-red-50 border-4 border-red-200 p-6 rounded-3xl space-y-4">
            <h4 className="font-black text-red-800 uppercase text-sm">Keamanan</h4>
            <button type="button" className="w-full py-3 bg-white border-2 border-red-600 text-red-600 font-black uppercase text-xs hover:bg-red-600 hover:text-white transition-all rounded-xl shadow-[4px_4px_0px_0px_rgba(220,38,38,0.1)] flex items-center justify-center gap-2">
              <Lock size={14} /> Ganti Password
            </button>
          </div>
        </div>

        {/* SISI KANAN: FORM */}
        <div className="lg:col-span-8">
          <form onSubmit={handleUpdate} className="bg-white border-4 border-black p-8 rounded-3xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] space-y-6">
            <h3 className="font-black uppercase italic text-lg border-b-2 border-gray-100 pb-4 mb-4">Informasi Umum</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">Nama Perusahaan</label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">Deskripsi Singkat</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  {/* FIX: Hapus 'block', gunakan 'flex' saja */}
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">
                    <Phone size={12} /> Telepon Kantor
                  </label>
                  <input 
                    type="text"
                    value={formData.contactNumber}
                    onChange={(e) => setFormData({...formData, contactNumber: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
                    required
                  />
                </div>
                <div>
                  {/* FIX: Hapus 'block', gunakan 'flex' saja */}
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">
                    <Mail size={12} /> Email Resmi
                  </label>
                  <input 
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                {/* FIX: Hapus 'block', gunakan 'flex' saja */}
                <label className="flex items-center gap-2 text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">
                  <MapPin size={12} /> Alamat Kantor Pusat
                </label>
                <textarea 
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold resize-none"
                  required
                />
              </div>
            </div>

            <div className="pt-6 border-t-2 border-gray-100 flex justify-end gap-4">
              <button 
                type="submit"
                disabled={updating}
                className="bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic tracking-tighter hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] flex items-center gap-2 disabled:opacity-50"
              >
                {updating ? <Loader2 className="animate-spin" /> : <Save />}
                {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}