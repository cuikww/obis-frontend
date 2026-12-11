"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { authApi } from "@/features/auth/services/authApi";
import Link from "next/link";
import { Loader2, KeyRound } from "lucide-react";
import { notify } from '@/lib/notify';

// Komponen internal yang menggunakan useSearchParams dibungkus Suspense (Best Practice Next.js 13+)
function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailQuery = searchParams.get('email') || '';

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailQuery) {
      setErrorMessage("Alamat email tidak ditemukan. Silakan mulai ulang pendaftaran.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      await authApi.verifyOtp(emailQuery, otp);
      notify("Verifikasi Berhasil! Silakan masuk ke akun Anda.", 'success');
      router.push("/login");
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Kode OTP salah atau sudah kedaluwarsa.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleVerify} className="space-y-6">
      {errorMessage && (
        <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl mb-6">
          <p className="text-red-600 text-xs font-black uppercase tracking-tight">⚠️ {errorMessage}</p>
        </div>
      )}

      <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 p-5 rounded-2xl mb-6 text-center">
        <p className="text-xs font-bold text-zinc-500 mb-1">Kode OTP telah dikirim ke:</p>
        <p className="text-sm font-black text-black">{emailQuery || "Email tidak terdeteksi"}</p>
      </div>

      <div>
        <label className="flex items-center gap-2 text-[10px] font-black uppercase mb-2 text-zinc-400 tracking-wider">
          <KeyRound size={14} /> Masukkan 6-Digit Kode
        </label>
        <input 
          type="text" 
          required 
          maxLength={6}
          className="w-full px-5 py-4 rounded-2xl border-4 border-black bg-white text-black focus:border-yellow-400 focus:bg-yellow-50 transition-all outline-none font-black text-center text-3xl tracking-[1em]"
          placeholder="------"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Hanya menerima angka
        />
      </div>

      <button 
        type="submit" 
        disabled={isLoading || otp.length < 6 || !emailQuery}
        className="w-full bg-black text-white font-black py-5 mt-6 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all uppercase tracking-widest shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none disabled:opacity-30 disabled:grayscale flex justify-center items-center gap-2"
      >
        {isLoading ? <Loader2 className="animate-spin" /> : null}
        {isLoading ? "MEMVERIFIKASI..." : "VERIFIKASI AKUN"}
      </button>

      <div className="flex justify-center mt-8">
        <Link href="/login" className="text-sm font-bold text-zinc-400 hover:text-black underline transition-colors">
          Batal dan kembali ke Login
        </Link>
      </div>
    </form>
  );
}

export default function VerifyOtpPage() {
  return (
    <AuthLayout title="Cek Email Anda" subtitle="Satu langkah lagi menuju perjalananmu.">
      <Suspense fallback={<div className="p-10 text-center font-black animate-pulse">Memuat form verifikasi...</div>}>
        <VerifyOtpContent />
      </Suspense>
    </AuthLayout>
  );
}