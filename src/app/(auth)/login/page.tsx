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

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // 1. Hit API Backend
      const res = await authApi.login(formData);
      const token = res.access_token;

      // 2. Pasang Header Axios
      api.defaults.headers.Authorization = `Bearer ${token}`;

      // 3. Ambil Profile Lengkap
      const profileRes = await authApi.getMe(); 
      const profileData = profileRes.data || profileRes;
      const decoded: any = jwtDecode(token);

      // 4. Mapping Data User
      const userData: User = {
        id: profileData?.id || decoded.sub,
        email: profileData?.email || decoded.email || "",
        role: (profileData?.role || decoded.role || "customer").toLowerCase(),
        name: profileData?.name || profileData?.email?.split('@')[0] || "User",
        poBusId: profileData?.poBus?.id || null
      };

      // 5. Simpan ke Store & Cookie (Menjalankan fungsi di useAuthStore)
      await setAuth(userData, token);

      // 6. Redirect Paksa
      // Menggunakan router.refresh + router.push untuk memastikan Middleware membaca cookie terbaru
      router.refresh();
      
      let targetPath = "/";
      if (userData.role === 'super-admin') targetPath = "/admin-super/dashboard";
      else if (userData.role === 'admin-po') targetPath = "/admin-po/dashboard";

      router.replace(targetPath);

    } catch (err: any) {
      console.error("Login Gagal:", err);
      setErrorMessage(err.response?.data?.message || "Email atau password tidak sesuai.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Masuk Akun" subtitle="Lanjutkan akses ke panel LaloBus.">
      <form onSubmit={handleLogin} className="space-y-6">
        {errorMessage && (
          <div className="bg-red-50 border-2 border-red-600 p-4 rounded-xl mb-4">
            <p className="text-red-600 text-[10px] font-black uppercase">⚠️ {errorMessage}</p>
          </div>
        )}
        
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 text-zinc-400">Email</label>
          <input 
            type="email" required placeholder="admin@email.com"
            className="w-full px-5 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 text-zinc-400">Password</label>
          <input 
            type="password" required placeholder="********"
            className="w-full px-5 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
        </div>
        
        <button 
          type="submit" 
          disabled={isLoading} 
          className="w-full bg-black text-white font-black py-4 mt-2 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] uppercase active:translate-y-1"
        >
          {isLoading ? "LOADING..." : "MASUK KE DASHBOARD"}
        </button>
      </form>
    </AuthLayout>
  );
}