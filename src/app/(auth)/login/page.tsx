"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/features/auth/services/authApi";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { api } from "@/lib/axios"; // Import api instance langsung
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
    // 1. Login
    const res = await authApi.login(formData);
    const token = res.access_token;

    // 2. Set Header Axios secara instan
    api.defaults.headers.Authorization = `Bearer ${token}`;

    // 3. Ambil Profile
    const profileRes = await authApi.getMe(); 
    
    // DEBUG: Cek struktur asli profileRes di console browser
    console.log("Respon Profile Asli:", profileRes);

    /**
     * ANTISIPASI STRUKTUR:
     * Kadang NestJS/Axios membungkus data di dalam profileRes.data
     */
    const profileData = profileRes.data || profileRes;

    const decoded: any = jwtDecode(token);

    // 4. Konstruksi User Data dengan Defensive Programming (Optional Chaining)
    const userData: User = {
      id: profileData?.id || decoded.sub,
      email: profileData?.email || decoded.email || "",
      role: profileData?.role || decoded.role,
      // Gunakan ?. dan fallback string kosong agar tidak error split
      name: profileData?.name || profileData?.email?.split('@')[0] || "User",
      poBusId: profileData?.poBus?.id || null
    };

    // 5. Simpan ke Store
    setAuth(userData, token);

    // 6. Redirect
    const path = userData.role === 'super-admin' ? "/admin-super/dashboard" : "/admin-po/dashboard";
    router.replace(path);
    router.refresh();

  } catch (err: any) {
    console.error("Login Error Details:", err);
    setErrorMessage(err.response?.data?.message || "Gagal memproses data masuk.");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <AuthLayout title="Masuk Akun" subtitle="Partner Perjalanan Terbaik Anda.">
       {/* UI Form kamu tetap sama ... */}
       <form onSubmit={handleLogin} className="space-y-6">
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl mb-4">
            <p className="text-red-600 text-xs font-black uppercase tracking-tight">⚠️ {errorMessage}</p>
          </div>
        )}
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 text-gray-400">Email</label>
          <input 
            type="email" required placeholder="nama@email.com"
            className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase mb-1.5 text-gray-400">Password</label>
          <input 
            type="password" required placeholder="********"
            className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 bg-gray-50 text-black focus:border-black focus:bg-white transition-all outline-none font-bold"
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
        </div>
        <button type="submit" disabled={isLoading} className="w-full bg-black text-white font-black py-4 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all shadow-lg uppercase">
          {isLoading ? "MEMPROSES..." : "MASUK KE LALOBUS"}
        </button>
      </form>
    </AuthLayout>
  );
}