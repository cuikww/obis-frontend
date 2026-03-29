"use client";
import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { authApi } from '@/features/auth/services/authApi';
import { Loader2, KeyRound, ArrowLeft,Link} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return setAlertConfig({ isOpen: true, title: 'Token Tidak Valid', message: 'Tautan pemulihan tidak ditemukan.', type: 'error' });
    if (newPassword.length < 6) return setAlertConfig({ isOpen: true, title: 'Kata Sandi Lemah', message: 'Kata sandi minimal harus 6 karakter.', type: 'error' });

    setLoading(true);
    try {
      await authApi.resetPassword(token, newPassword);
      setAlertConfig({
        isOpen: true,
        title: 'Pembaruan Berhasil',
        message: 'Kata sandi Anda telah berhasil diubah. Silakan masuk menggunakan sandi baru.',
        type: 'success'
      });
      setTimeout(() => router.push('/login'), 2500);
    } catch (error: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Kesalahan',
        message: error.response?.data?.message || 'Gagal mengubah kata sandi. Token mungkin kedaluwarsa.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-black uppercase text-red-500 mb-4">Akses Ditolak</h2>
        <p className="font-bold text-zinc-500 mb-8 uppercase text-xs">Token pemulihan tidak ditemukan atau sudah tidak berlaku.</p>
        <Link href="/login" className="bg-black text-white px-8 py-3 rounded-xl font-black uppercase text-xs">Kembali ke Login</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-yellow-400 flex flex-col justify-center items-center p-4 font-sans text-black">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <div className="w-full max-w-md bg-white border-4 border-black rounded-[30px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2">Buat Sandi Baru</h2>
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-8">Pastikan kata sandi baru Anda aman dan mudah diingat</p>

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
            className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(0,0,0,0.3)] hover:bg-zinc-800 transition-all active:translate-y-1 flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20}/> : 'Simpan Sandi Baru'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-yellow-500" size={40} />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
}