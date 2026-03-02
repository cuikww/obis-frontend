"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/features/auth/services/authApi";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { api } from "@/lib/axios";
import { jwtDecode } from "jwt-decode";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import Link from "next/link"; // Pastikan ini diimpor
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
      // 1. Login & Dapatkan Token
      const res = await authApi.login(formData);
      const token = res.access_token;

      // 2. Set Header Axios
      api.defaults.headers.Authorization = `Bearer ${token}`;

      // 3. Ambil Profile Lengkap
      const profileRes = await authApi.getMe(); 
      const profileData = profileRes.data || profileRes;
      const decoded: any = jwtDecode(token);

      // 4. Konstruksi User Data (Normalisasi role ke lowercase)
      const userData: User = {
        id: profileData?.id || decoded.sub,
        email: profileData?.email || decoded.email || "",
        role: (profileData?.role || decoded.role)?.toLowerCase(),
        name: profileData?.name || profileData?.email?.split('@')[0] || "User",
        poBusId: profileData?.poBus?.id || null
      };

      // 5. Simpan ke Zustand & Cookies
      setAuth(userData, token);

      // 6. LOGIKA REDIRECT BERBASIS ROLE (FIXED)
      let targetPath = "/"; // Default untuk customer

      if (userData.role === 'super-admin') {
        targetPath = "/admin-super/dashboard";
      } else if (userData.role === 'admin-po') {
        targetPath = "/admin-po/dashboard";
      } else {
        targetPath = "/"; // Customer diarahkan ke Landing Page/Home
      }

      router.replace(targetPath);
      router.refresh();

    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Gagal memproses data masuk. Periksa kembali email dan password Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Masuk Akun" subtitle="Partner Perjalanan Terbaik Anda.">
      <form onSubmit={handleLogin} className="space-y-6">
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl mb-4">
            <p className="text-red-600 text-xs font-black uppercase tracking-tight">⚠️ {errorMessage}</p>
          </div>
        )}
        
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">Email</label>
          <input 
            type="email" required placeholder="nama@email.com"
            className="w-full px-5 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 text-gray-400 tracking-wider">Password</label>
          <input 
            type="password" required placeholder="********"
            className="w-full px-5 py-4 rounded-2xl border-2 border-zinc-100 bg-zinc-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
        </div>
        
        <button type="submit" disabled={isLoading} className="w-full bg-black text-white font-black py-4 mt-2 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] uppercase tracking-widest active:translate-y-1 active:shadow-none disabled:opacity-50">
          {isLoading ? "MEMPROSES..." : "MASUK KE LALOBUS"}
        </button>

        {/* PENAMBAHAN TAUTAN REGISTRASI */}
        <div className="flex flex-col items-center gap-2 mt-8 pt-6 border-t-2 border-zinc-100">
          <p className="text-sm text-zinc-500 font-bold">
            Belum punya akun penumpang? <Link href="/register" className="text-black underline decoration-2 hover:text-yellow-500 transition-colors">Daftar di sini</Link>
          </p>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-2">
            Atau
          </p>
          <Link href="/register/admin-po" className="text-xs text-zinc-500 font-bold hover:text-black transition-colors">
            Aktivasi Akun Admin PO
          </Link>
        </div>

      </form>
    </AuthLayout>
  );
}