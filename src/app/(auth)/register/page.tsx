"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { authApi } from "@/features/auth/services/authApi";
import Link from "next/link";
import { Loader2, User, Phone, Mail, Lock } from "lucide-react";
import AlertModal from '@/components/ui/AlertModal';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authApi.register(formData);
      setAlertConfig({
        isOpen: true,
        title: 'Registrasi Berhasil',
        message: 'Akun Anda berhasil dibuat. Silakan verifikasi email Anda melalui kode OTP.',
        type: 'success'
      });
      setTimeout(() => router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`), 2000);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setAlertConfig({
        isOpen: true,
        title: 'Registrasi Gagal',
        message: Array.isArray(msg) ? msg[0] : msg || "Terjadi kesalahan saat mendaftarkan akun.",
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Buat Akun" subtitle="Mulai pengalaman perjalanan Anda bersama LaloBus.">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <form onSubmit={handleRegister} className="space-y-4">
        {[
          { label: 'Nama Lengkap', key: 'name', icon: User, type: 'text' },
          { label: 'No. Handphone', key: 'phone', icon: Phone, type: 'text' },
          { label: 'Email', key: 'email', icon: Mail, type: 'email' },
          { label: 'Kata Sandi', key: 'password', icon: Lock, type: 'password' },
        ].map((field) => (
          <div key={field.key} className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 underline decoration-yellow-400 decoration-2">{field.label}</label>
            <div className="relative">
              <field.icon className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input 
                type={field.type} required 
                className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
                placeholder={`Ketik ${field.label.toLowerCase()}...`}
                onChange={(e) => setFormData({...formData, [field.key]: e.target.value})}
              />
            </div>
          </div>
        ))}

        <button 
          type="submit" disabled={isLoading}
          className="w-full bg-black text-white font-black py-4 mt-6 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:translate-y-1 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="animate-spin mx-auto" size={24} /> : "DAFTAR SEKARANG"}
        </button>
        
        <div className="text-center mt-8 space-y-3">
          <p className="text-[10px] font-black uppercase text-zinc-400">
            Sudah punya akun? <Link href="/login" className="text-black underline decoration-2 hover:text-yellow-500 transition-colors">Masuk di sini</Link>
          </p>
          <div className="pt-4 border-t-2 border-dashed border-zinc-100">
             <Link href="/register/admin-po" className="text-[10px] font-black uppercase text-blue-600 hover:underline">
                Registrasi Sebagai Mitra PO Bus
             </Link>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
}