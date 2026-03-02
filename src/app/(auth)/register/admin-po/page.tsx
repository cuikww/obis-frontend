"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { authApi } from "@/features/auth/services/authApi";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function RegisterAdminPoPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", password: "", secretKey: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      await authApi.registerAdminPo(formData);
      // Alihkan ke halaman verifikasi dengan membawa parameter email
      router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setErrorMessage(Array.isArray(msg) ? msg[0] : msg || "Gagal mendaftar, pastikan Secret Key valid.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Aktivasi Akun PO" subtitle="Gabung ke Ekosistem LaloBus">
      <form onSubmit={handleRegister} className="space-y-4">
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl mb-6">
            <p className="text-red-600 text-xs font-black uppercase tracking-tight">⚠️ {errorMessage}</p>
          </div>
        )}

        {/* INPUT SECRET KEY */}
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 underline decoration-yellow-400 decoration-2 text-zinc-600 tracking-wider">
            Secret Key Mitra
          </label>
          <input 
            type="text" 
            required 
            className="w-full px-5 py-4 rounded-2xl border-2 border-black bg-yellow-50 text-black focus:bg-white transition-all outline-none font-black uppercase placeholder:text-zinc-300 placeholder:normal-case"
            placeholder="Masukkan kode unik dari Super Admin"
            onChange={(e) => setFormData({...formData, secretKey: e.target.value})}
          />
        </div>

        {/* INPUT DATA DIRI */}
        {['Nama Pengelola', 'No. Handphone', 'Email Resmi', 'Password'].map((label, idx) => {
          const keys = ['name', 'phone', 'email', 'password'] as const;
          return (
            <div key={idx}>
              <label className="block text-[10px] font-black uppercase mb-1.5 text-zinc-400 tracking-wider">
                {label}
              </label>
              <input 
                type={label === 'Password' ? 'password' : label.includes('Email') ? 'email' : 'text'} 
                required 
                className="w-full px-5 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold placeholder:text-zinc-300"
                placeholder={`Ketik ${label.toLowerCase()}...`}
                onChange={(e) => setFormData({...formData, [keys[idx]]: e.target.value})}
              />
            </div>
          );
        })}

        <button 
          type="submit" 
          disabled={isLoading}
          className="w-full bg-black text-white font-black py-4 mt-6 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : null}
          {isLoading ? "MEMPROSES..." : "AKTIFKAN AKUN MITRA"}
        </button>
        
        <div className="flex justify-center mt-6">
          <Link href="/login" className="text-xs text-zinc-500 font-bold underline decoration-2 hover:text-black transition-colors">
            Kembali ke Halaman Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}