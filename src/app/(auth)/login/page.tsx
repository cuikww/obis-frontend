"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/features/auth/services/authApi";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { api } from "@/lib/axios";
import { jwtDecode } from "jwt-decode";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import Link from "next/link";
import { User } from "@/features/auth/types";
import { Loader2, KeyRound, Mail, ChevronRight, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword,setShowPassword] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await authApi.login(formData);
      const token = res.access_token;
      api.defaults.headers.Authorization = `Bearer ${token}`;

      const profileRes = await authApi.getMe(); 
      const profileData = profileRes.data || profileRes;
      const decoded: any = jwtDecode(token);

      const userData: User = {
        id: profileData?.id || decoded.sub,
        email: profileData?.email || decoded.email || "",
        role: (profileData?.role || decoded.role || "customer").toLowerCase(),
        name: profileData?.name || profileData?.email?.split('@')[0] || "User",
        poBusId: profileData?.poBus?.id || null
      };

      await setAuth(userData, token);
      router.refresh();
      
      let targetPath = "/";
      if (userData.role === 'super-admin') targetPath = "/admin-super/dashboard";
      else if (userData.role === 'admin-po') targetPath = "/admin-po/dashboard";

      router.replace(targetPath);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Kredensial yang Anda masukkan tidak sesuai.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Masuk Akun" subtitle="Akses kembali layanan transportasi LaloBus.">
      <form onSubmit={handleLogin} className="space-y-5">
        {errorMessage && (
          <div className="bg-red-50 border-2 border-red-600 p-4 rounded-xl mb-4">
            <p className="text-red-600 text-[10px] font-black uppercase tracking-tight">Kesalahan: {errorMessage}</p>
          </div>
        )}
        
        <div className="space-y-2">
          <label className="block text-[10px] font-black uppercase ml-1 text-zinc-400">Email</label>
          <div className="relative">
             <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
             <input 
               type="email" required placeholder="admin@email.com"
               className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
               onChange={(e) => setFormData({...formData, email: e.target.value})}
             />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <label className="text-[10px] font-black uppercase text-zinc-400">Kata Sandi</label>
            <Link 
              href="/forgot-password" 
              className="text-[10px] font-black uppercase text-blue-600 hover:underline"
            >
              Lupa Sandi?
            </Link>
          </div>
          <div className="relative group">
            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" size={18} />
            
            <input 
              type={showPassword ? "text" : "password"} // Dinamis: text atau password
              required 
              placeholder="********"
              className="w-full pl-12 pr-12 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />

            {/* Tombol Mata */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black transition-colors p-1"
              aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        
        <button 
          type="submit" 
          disabled={isLoading} 
          className="w-full bg-black text-white font-black py-4 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] uppercase active:translate-y-1 active:shadow-none flex justify-center items-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" /> : "MASUK KE DASHBOARD"}
        </button>

        <div className="text-center mt-6 space-y-4">
          <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">
            Belum punya akun?{" "}
            <Link href="/register" className="text-black underline decoration-2 decoration-yellow-400 hover:text-yellow-600">
              Daftar Sekarang
            </Link>
          </p>
          
          <div className="pt-4 border-t-2 border-dashed border-zinc-100">
             <Link href="/register/admin-po" className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-zinc-400 hover:text-black transition-colors">
                Aktivasi Akun Mitra PO <ChevronRight size={14} />
             </Link>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
}