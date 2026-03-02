"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { authApi } from "@/features/auth/services/authApi";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Menggunakan endpoint /users/customer/register
      const response = await authApi.register(formData);
      alert(response.message || "Registrasi Berhasil!");
      router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setErrorMessage(Array.isArray(msg) ? msg[0] : msg || "Gagal mendaftar, coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Buat Akun" subtitle="Mulai Perjalanan Anda Di Sini.">
      <form onSubmit={handleRegister} className="space-y-4">
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl mb-6">
            <p className="text-red-600 text-xs font-black uppercase tracking-tight">⚠️ {errorMessage}</p>
          </div>
        )}

        {['Nama Lengkap', 'No. Handphone', 'Email', 'Password'].map((label, idx) => {
          const keys = ['name', 'phone', 'email', 'password'] as const;
          return (
            <div key={idx}>
              <label className="block text-[10px] font-black uppercase mb-1.5 underline decoration-yellow-400 decoration-2 text-gray-400 tracking-wider">
                {label}
              </label>
              <input 
                type={label === 'Password' ? 'password' : label === 'Email' ? 'email' : 'text'} 
                required 
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold placeholder:text-gray-300 shadow-sm"
                placeholder={`Ketik ${label.toLowerCase()}...`}
                onChange={(e) => setFormData({...formData, [keys[idx]]: e.target.value})}
              />
            </div>
          );
        })}

        <button 
          type="submit" 
          disabled={isLoading}
          className="w-full bg-black text-white font-black py-4 mt-6 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none disabled:opacity-50"
        >
          {isLoading ? "PROSES..." : "DAFTAR SEKARANG"}
        </button>
        
        <div className="flex justify-center mt-8">
          <p className="text-sm text-gray-500 font-bold">
            Sudah punya akun? <Link href="/login" className="text-black underline decoration-2 hover:text-yellow-500 transition-colors">Masuk di sini</Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}