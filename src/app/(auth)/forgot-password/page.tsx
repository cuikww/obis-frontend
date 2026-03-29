"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { authApi } from '@/features/auth/services/authApi';
import { Loader2, ArrowLeft, Mail } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSuccess(true);
    } catch (error: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Permintaan Gagal',
        message: error.response?.data?.message || "Gagal memproses permintaan reset kata sandi.",
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-yellow-400 flex flex-col justify-center items-center p-4 font-sans text-black">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <Link href="/login" className="absolute top-8 left-8 font-black uppercase flex items-center gap-2 hover:underline">
        <ArrowLeft size={16}/> Kembali ke Login
      </Link>

      <div className="w-full max-w-md bg-white border-4 border-black rounded-[30px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2">Lupa Sandi</h2>
        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-8">Masukkan email untuk menerima tautan pemulihan</p>

        {success ? (
          <div className="bg-green-100 border-4 border-black p-6 rounded-2xl text-center">
            <h3 className="font-black text-green-700 uppercase mb-2">Email Terkirim</h3>
            <p className="text-xs font-bold text-zinc-600">Silakan periksa kotak masuk email Anda untuk instruksi selanjutnya.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-500 ml-1">Alamat Email Terdaftar</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input 
                  type="email" required
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 border-4 border-black rounded-2xl font-bold outline-none focus:bg-yellow-50 transition-colors"
                  placeholder="nama@email.com"
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading || !email}
              className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic shadow-[6px_6px_0px_0px_rgba(0,0,0,0.3)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 active:shadow-none flex justify-center items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20}/> : 'Kirim Tautan Reset'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}