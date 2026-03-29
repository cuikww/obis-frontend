"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { authApi } from "@/features/auth/services/authApi";
import Link from "next/link";
import { Loader2, User as UserIcon, Phone, Mail, Lock, Key } from "lucide-react";
import AlertModal from '@/components/ui/AlertModal';

export default function RegisterAdminPoPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", password: "", secretKey: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authApi.registerAdminPo(formData);
      setAlertConfig({
        isOpen: true,
        title: 'Registrasi Berhasil',
        message: 'Akun mitra telah didaftarkan. Silakan verifikasi kode OTP yang dikirim ke email Anda.',
        type: 'success'
      });
      setTimeout(() => router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`), 2000);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setAlertConfig({
        isOpen: true,
        title: 'Aktivasi Gagal',
        message: Array.isArray(msg) ? msg[0] : msg || "Pastikan Secret Key valid dan data belum terdaftar.",
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Aktivasi Mitra" subtitle="Gabung ke ekosistem transportasi LaloBus.">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <form onSubmit={handleRegister} className="space-y-4">
        {/* SECRET KEY */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Secret Key Mitra</label>
          <div className="relative">
            <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" required
              className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-black bg-yellow-50 text-black focus:bg-white outline-none font-black uppercase"
              placeholder="KODE UNIK ADMIN"
              onChange={(e) => setFormData({...formData, secretKey: e.target.value})}
            />
          </div>
        </div>

        {/* INPUT FIELDS */}
        {[
          { label: 'Nama Pengelola', key: 'name', icon: UserIcon, type: 'text' },
          { label: 'No. Handphone', key: 'phone', icon: Phone, type: 'text' },
          { label: 'Email Resmi', key: 'email', icon: Mail, type: 'email' },
          { label: 'Kata Sandi', key: 'password', icon: Lock, type: 'password' },
        ].map((field) => (
          <div key={field.key} className="space-y-1">
            <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">{field.label}</label>
            <div className="relative">
              <field.icon className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input 
                type={field.type} required 
                className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
                placeholder={`Ketik ${field.label.toLowerCase()}...`}
                onChange={(e) => setFormData({...formData, [field.key]: e.target.value})}
              />
            </div>
          </div>
        ))}

        <button 
          type="submit" disabled={isLoading}
          className="w-full bg-black text-white font-black py-4 mt-6 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : "AKTIFKAN AKUN MITRA"}
        </button>
        
        <div className="text-center mt-6 space-y-3">
          <Link href="/login" className="block text-[10px] font-black uppercase text-zinc-400 hover:text-black">
            Sudah punya akun? Masuk
          </Link>
          <Link href="/register" className="block text-[10px] font-black uppercase text-blue-600 hover:underline">
            Daftar sebagai Penumpang Umum
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}