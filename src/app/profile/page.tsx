"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { User as UserIcon, Mail, Phone, ArrowLeft, LogOut, ShieldCheck, Ticket, Camera, Loader2, CheckCircle2, X, MessageSquare } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, setUser } = useAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{isOpen: boolean, title: string, message: string, type: 'success'|'error'|'info'}>({ isOpen: false, title: '', message: '', type: 'info' });
  
  const [formData, setFormData] = useState({ name: '', phone: '' });

  useEffect(() => {
    setIsHydrated(true);
    if (user) {
      setFormData({ name: user.name || '', phone: user.phone || '' });
    }
  }, [user]);

  useEffect(() => {
    if (isHydrated && !user) router.push('/login');
  }, [isHydrated, user, router]);

  const handleLogout = () => {
    if (confirm("Apakah Anda yakin ingin keluar dari LaloBus?")) {
      logout();
      window.location.href = '/';
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Nama tidak boleh kosong.', type: 'error' });
    }

    setIsSaving(true);
    try {
      const updatedUser = await customerApi.updateProfile(formData);
      if (updatedUser) {
        setUser(updatedUser); 
        setIsEditing(false);
        setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Profil berhasil diperbarui.', type: 'success' });
      }
    } catch (error: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: error.response?.data?.message || 'Gagal memperbarui profil.', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isHydrated || !user) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center"><Loader2 className="animate-spin text-yellow-500" size={40} /></div>;

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      {/* NAVBAR: Back Kiri, Logout Kanan, Padding Disamakan */}
      <nav className="h-20 bg-white border-b-4 border-black px-6 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
            <ArrowLeft size={24}/>
          </button>
          <Link href="/" className="font-black text-2xl tracking-tighter uppercase italic hidden md:block">LaloBus</Link>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 bg-white text-red-600 border-2 border-black rounded-lg font-black text-[10px] uppercase hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 active:translate-y-1 active:shadow-none">
          <LogOut size={14} /> Keluar
        </button>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white border-r-4 border-black py-8 hidden md:flex flex-col gap-2 h-[calc(100vh-5rem)] sticky top-20">
          <div className="px-6 mb-4"><p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Menu Akun</p></div>
          <Link href="/history" className="pl-6 pr-4 py-4 font-bold text-zinc-500 uppercase text-xs hover:text-black hover:bg-zinc-50 transition-colors flex items-center gap-3">
            <Ticket size={16} /> Pesanan Saya
          </Link>
          <button className="text-left pl-6 pr-4 py-4 bg-yellow-400 border-r-8 border-black font-black uppercase italic text-sm flex items-center gap-3 w-full">
            <UserIcon size={16} /> Profil Saya
          </button>
          <Link href="/complaints" className="pl-6 pr-4 py-4 font-bold text-zinc-500 uppercase text-xs hover:text-black hover:bg-zinc-50 transition-colors flex items-center gap-3">
            <MessageSquare size={16} /> Pusat Bantuan
          </Link>
        </aside>

        <main className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-8">
            <header>
              <h2 className="text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-2">Akun Saya</h2>
              <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em] ml-3">Informasi dasar dan kontak</p>
            </header>

            <form onSubmit={handleSaveProfile} className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400 -mr-16 -mt-16 rounded-full border-4 border-black z-0"></div>
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="w-32 h-32 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative group">
                  <span className="font-black text-5xl uppercase italic text-black">
                    {formData.name?.charAt(0) || user.name?.charAt(0) || '?'}
                  </span>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"><Camera className="text-white" size={24} /></div>
                </div>

                <div className="text-center md:text-left flex-1">
                  {isEditing ? (
                    <div className="space-y-1">
                      <p className="text-[9px] font-black uppercase text-yellow-600">Nama Lengkap</p>
                      <input type="text" className="text-2xl font-black uppercase italic border-b-4 border-black outline-none w-full bg-yellow-50 px-2 py-1" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} autoFocus />
                    </div>
                  ) : (
                    <h3 className="text-3xl font-black uppercase italic leading-none mb-2">{user.name}</h3>
                  )}
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                    <span className="px-3 py-1 bg-green-100 border-2 border-black rounded-full text-[10px] font-black uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"><ShieldCheck size={12} className="text-green-600" /> Terverifikasi</span>
                    <span className="px-3 py-1 bg-zinc-100 border-2 border-black rounded-full text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">{user.role}</span>
                  </div>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 tracking-widest flex items-center gap-2"><Mail size={12}/> Email (ID Akun)</label>
                  <div className="w-full bg-zinc-100 border-2 border-zinc-300 p-4 rounded-2xl font-bold text-zinc-400 cursor-not-allowed italic">{user.email}</div>
                  <p className="text-[8px] font-bold text-zinc-400 ml-2 italic">*Email tidak dapat diubah</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 ml-1 tracking-widest flex items-center gap-2"><Phone size={12}/> No. WhatsApp</label>
                  {isEditing ? (
                    <input type="text" className="w-full bg-yellow-50 border-2 border-black p-4 rounded-2xl font-bold outline-none focus:ring-4 ring-yellow-200 transition-all" value={formData.phone} placeholder="Contoh: 0812345678" onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} />
                  ) : (
                    <div className="w-full bg-zinc-50 border-2 border-black p-4 rounded-2xl font-bold text-zinc-600">{user.phone || "Belum ditambahkan"}</div>
                  )}
                </div>
              </div>

              <div className="mt-10 border-t-4 border-dashed border-zinc-100 pt-8 flex justify-end gap-4 relative z-10">
                {isEditing ? (
                  <>
                    <button type="button" disabled={isSaving} onClick={() => { setIsEditing(false); setFormData({ name: user.name, phone: user.phone || '' }); }} className="px-6 py-3 font-black uppercase text-xs text-zinc-400 hover:text-black transition-colors flex items-center gap-2"><X size={16} /> Batal</button>
                    <button type="submit" disabled={isSaving} className="bg-black text-white px-8 py-3 rounded-2xl font-black uppercase italic text-sm hover:bg-green-500 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 active:translate-y-1 active:shadow-none">
                      {isSaving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} Simpan Profil
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setIsEditing(true)} className="bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic text-sm hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none flex items-center gap-2">
                    <UserIcon size={18} /> Edit Profil
                  </button>
                )}
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}