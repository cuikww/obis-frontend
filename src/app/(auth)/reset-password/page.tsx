"use client";
import React, { useState, Suspense } from 'react'; // Tambah Suspense
import { useSearchParams, useRouter } from 'next/navigation';
import { authApi } from '@/features/auth/services/authApi';
import { Loader2, KeyRound } from 'lucide-react';

// 1. Pindahkan logika utama ke dalam sub-komponen
function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return alert('Token reset tidak ditemukan atau tidak valid.');
    if (newPassword.length < 6) return alert('Kata sandi minimal 6 karakter.');

    setLoading(true);
    try {
      await authApi.resetPassword(token, newPassword);
      alert('✅ Kata sandi berhasil diubah! Silakan masuk dengan sandi baru.');
      router.push('/login');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Gagal mengubah kata sandi. Token mungkin sudah kedaluwarsa.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-black uppercase text-red-500">
        Akses Ditolak: Token Tidak Valid.
      </div>
    );
  }

  // Edit bagian return di sub-komponen ResetPasswordContent:
return (
  <div className="min-h-screen bg-yellow-400 flex flex-col justify-center items-center p-4 font-sans text-black">
    {/* Mengganti bg-blue-500 menjadi bg-yellow-400 */}
    <div className="w-full max-w-md bg-white border-4 border-black rounded-[30px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
      <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2 text-center md:text-left">Buat Sandi Baru</h2>
      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-8 text-center md:text-left">Pastikan sandi baru anda aman dan mudah diingat</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Kata Sandi Baru</label>
          <div className="relative">
            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="password" required minLength={6}
              value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border-4 border-black rounded-2xl font-bold outline-none focus:bg-yellow-50 transition-colors"
              placeholder="Minimal 6 karakter"
            />
          </div>
        </div>

        <button 
          type="submit" disabled={loading || !newPassword}
          className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(0,0,0,0.3)] hover:bg-zinc-800 transition-all active:translate-y-1 active:shadow-none flex justify-center items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={20}/> : 'Simpan Sandi Baru'}
        </button>
      </form>
    </div>
  </div>
);
}

// 2. Export utama yang membungkus sub-komponen dengan Suspense
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}