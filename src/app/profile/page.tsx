"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  ArrowLeft, 
  LogOut, 
  ShieldCheck, 
  Ticket,
  Camera,
  Loader2,
  CheckCircle2,
  X
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, setUser } = useAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);
  
  // STATE MANAJEMEN EDIT
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Inisialisasi formData dengan string kosong untuk menghindari uncontrolled input
  const [formData, setFormData] = useState({
    name: '',
    phone: ''
  });

  // Fix Hydration & Sync data awal
  useEffect(() => {
    setIsHydrated(true);
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || ''
      });
    }
  }, [user]);

  // Proteksi Halaman
  useEffect(() => {
    if (isHydrated && !user) {
      router.push('/login');
    }
  }, [isHydrated, user, router]);

  const handleLogout = () => {
    if (confirm("Apakah kamu yakin ingin keluar dari LaloBus?")) {
      logout();
      window.location.href = '/';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return alert("Nama tidak boleh kosong.");

    setIsSaving(true);
    try {
      // Mengirim data ke Backend
      const updatedUser = await customerApi.updateProfile(formData);
      
      if (updatedUser) {
        // Update store Zustand agar UI sinkron di seluruh aplikasi
        setUser(updatedUser); 
        setIsEditing(false);
        alert("✅ Profil berhasil diperbarui!");
      }
    } catch (error: any) {
      console.error("Update error:", error);
      alert(error.response?.data?.message || "Gagal memperbarui profil. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  // Guard untuk proses loading awal/auth
  if (!isHydrated || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-yellow-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col">
      {/* NAVBAR */}
      <nav className="h-20 bg-white border-b-4 border-black px-6 lg:px-20 flex justify-between items-center sticky top-0 z-50">
        <Link href="/" className="font-black text-2xl tracking-tighter uppercase italic">LaloBus</Link>
        <Link href="/" className="px-4 py-2 bg-white border-2 border-black rounded-lg font-black text-[10px] uppercase italic hover:bg-yellow-400 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
          <ArrowLeft size={14} /> Kembali
        </Link>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-64 bg-white border-r-4 border-black py-8 hidden md:flex flex-col gap-2 h-[calc(100vh-5rem)] sticky top-20">
          <div className="px-6 mb-4">
            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Menu Akun</p>
          </div>
          <Link href="/history" className="pl-6 pr-4 py-4 font-bold text-zinc-500 uppercase text-xs hover:text-black hover:bg-zinc-50 transition-colors flex items-center gap-3">
            <Ticket size={16} /> Pesanan Saya
          </Link>
          <button className="text-left pl-6 pr-4 py-4 bg-yellow-400 border-r-8 border-black font-black uppercase italic text-sm flex items-center gap-3 w-full">
            <UserIcon size={16} /> Profil Saya
          </button>
          
          <div className="mt-auto px-6">
            <button 
              onClick={handleLogout}
              className="w-full py-3 bg-red-100 border-2 border-black rounded-xl font-black uppercase italic text-xs text-red-600 hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2"
            >
              <LogOut size={14} /> Keluar
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-8">
            <header>
              <h2 className="text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-2">Akun Saya</h2>
              <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em] ml-3">Informasi dasar dan kontak anda</p>
            </header>

            <form onSubmit={handleSaveProfile} className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden relative">
              {/* Dekorasi Bulat */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400 -mr-16 -mt-16 rounded-full border-4 border-black z-0"></div>

              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                {/* Avatar Inisial */}
                <div className="w-32 h-32 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative group">
                  <span className="font-black text-5xl uppercase italic text-black">
                    {/* ✅ FIX: Optional Chaining ?.charAt(0) */}
                    {formData.name?.charAt(0) || user.name?.charAt(0) || '?'}
                  </span>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                    <Camera className="text-white" size={24} />
                  </div>
                </div>

                <div className="text-center md:text-left flex-1">
                  {isEditing ? (
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase text-yellow-600">Nama Lengkap</p>
                      <input 
                        type="text"
                        className="text-2xl font-black uppercase italic border-b-4 border-black outline-none w-full bg-yellow-50 px-2 py-1"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        autoFocus
                      />
                    </div>
                  ) : (
                    <h3 className="text-3xl font-black uppercase italic leading-none mb-2">{user.name}</h3>
                  )}
                  
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                    <span className="px-3 py-1 bg-green-100 border-2 border-black rounded-full text-[10px] font-black uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      <ShieldCheck size={12} className="text-green-600" /> Terverifikasi
                    </span>
                    <span className="px-3 py-1 bg-zinc-100 border-2 border-black rounded-full text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                {/* EMAIL - READ ONLY */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 tracking-widest flex items-center gap-2">
                    <Mail size={12}/> Email (ID Akun)
                  </label>
                  <div className="w-full bg-zinc-100 border-2 border-zinc-300 p-4 rounded-2xl font-bold text-zinc-400 cursor-not-allowed italic">
                    {user.email}
                  </div>
                  <p className="text-[8px] font-bold text-zinc-400 ml-2 italic">*Email tidak dapat diubah</p>
                </div>

                {/* TELEPON - EDITABLE */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 ml-1 tracking-widest flex items-center gap-2">
                    <Phone size={12}/> No. WhatsApp
                  </label>
                  {isEditing ? (
                    <input 
                      type="text"
                      className="w-full bg-yellow-50 border-2 border-black p-4 rounded-2xl font-bold outline-none focus:ring-4 ring-yellow-200 transition-all"
                      value={formData.phone}
                      placeholder="Contoh: 0812345678"
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  ) : (
                    <div className="w-full bg-zinc-50 border-2 border-black p-4 rounded-2xl font-bold text-zinc-600">
                      {user.phone || "Belum ditambahkan"}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-10 border-t-4 border-dashed border-zinc-100 pt-8 flex justify-end gap-4 relative z-10">
                {isEditing ? (
                  <>
                    <button 
                      type="button"
                      disabled={isSaving}
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({ name: user.name, phone: user.phone || '' });
                      }}
                      className="px-6 py-3 font-black uppercase text-xs text-zinc-400 hover:text-black transition-colors flex items-center gap-2"
                    >
                      <X size={16} /> Batal
                    </button>
                    <button 
                      type="submit"
                      disabled={isSaving}
                      className="bg-black text-white px-8 py-3 rounded-2xl font-black uppercase italic text-sm hover:bg-green-500 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 active:translate-y-1 active:shadow-none"
                    >
                      {isSaving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                      Simpan Profil
                    </button>
                  </>
                ) : (
                  <button 
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic text-sm hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center gap-2"
                  >
                    <UserIcon size={18} /> Edit Profil
                  </button>
                )}
              </div>
            </form>

            {/* INFO BOX */}
            <div className="bg-blue-50 border-4 border-black rounded-[30px] p-6 flex items-start gap-4">
              <div className="p-3 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <ShieldCheck size={24} className="text-blue-600" />
              </div>
              <div>
                <h4 className="font-black uppercase italic text-sm mb-1 text-blue-900">Keamanan Data</h4>
                <p className="text-xs font-bold text-blue-800/70 leading-relaxed">
                  Data diri Anda digunakan untuk keperluan verifikasi E-Tiket di terminal dan pengiriman notifikasi perjalanan via WhatsApp.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}