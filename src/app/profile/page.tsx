"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import { 
  User as UserIcon, Mail, Phone, ArrowLeft, LogOut, 
  ShieldCheck, Ticket, Camera, Loader2, CheckCircle2, 
  X, MessageSquare, Menu, Home 
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function ProfilePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, setUser } = useAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // STATE MENU MOBILE
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'success'|'error'|'info' });
  
  const [formData, setFormData] = useState({ name: '', phone: '' });

  useEffect(() => {
    setIsHydrated(true);
    if (user) setFormData({ name: user.name || '', phone: user.phone || '' });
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
    if (!formData.name.trim()) return setAlertConfig({ isOpen: true, title: 'Perhatian', message: 'Nama tidak boleh kosong.', type: 'error' });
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
    } finally { setIsSaving(false); }
  };

  if (!isHydrated || !user) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center"><Loader2 className="animate-spin text-yellow-500" size={40} /></div>;

  return (
    <div className="min-h-screen bg-zinc-50 text-black font-sans flex flex-col relative overflow-x-hidden">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      {/* OVERLAY MOBILE */}
      {isMenuOpen && <div className="fixed inset-0 bg-black/60 z-[60] md:hidden backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />}

      <nav className="h-20 bg-white border-b-4 border-black px-4 md:px-10 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 md:hidden hover:bg-zinc-100 rounded-lg border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 transition-all">
            {isMenuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
          <button onClick={() => router.back()} className="p-2 hidden md:flex hover:bg-zinc-100 rounded-full border-2 border-transparent hover:border-black transition-all">
            <ArrowLeft size={24}/>
          </button>
          <Link href="/" className="font-black text-xl md:text-2xl tracking-tighter uppercase italic">LaloBus</Link>
        </div>
        <button onClick={handleLogout} className="px-4 py-2 bg-white text-red-600 border-2 border-black rounded-lg font-black text-[10px] uppercase hover:bg-red-500 hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
          <LogOut size={14} /> <span className="hidden sm:inline">Keluar</span>
        </button>
      </nav>

      <div className="flex flex-1">
        {/* SIDEBAR RESPONSIF */}
        <aside className={`fixed md:sticky top-0 md:top-20 left-0 h-screen md:h-[calc(100vh-5rem)] w-72 bg-white border-r-4 border-black py-8 z-[70] transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <div className="px-6 mb-4"><p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Menu Akun</p></div>
          <nav className="flex flex-col gap-2">
            {[
              { name: 'Pesanan Saya', path: '/history', icon: Ticket },
              { name: 'Profil Saya', path: '/profile', icon: UserIcon },
              { name: 'Pusat Bantuan', path: '/complaints', icon: MessageSquare }
            ].map((item) => (
              <Link key={item.path} href={item.path} onClick={() => setIsMenuOpen(false)} className={`pl-6 pr-4 py-4 font-bold uppercase text-xs flex items-center gap-3 transition-all ${pathname === item.path ? 'bg-yellow-400 border-r-8 border-black font-black italic text-sm' : 'text-zinc-500 hover:text-black hover:bg-zinc-50'}`}>
                <item.icon size={18} /> {item.name}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6 md:p-10 overflow-y-auto custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-8">
            <header>
              <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter border-l-8 border-yellow-400 pl-4 mb-2">Akun Saya</h2>
              <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em] ml-3">Informasi dasar dan kontak</p>
            </header>

            <form onSubmit={handleSaveProfile} className="bg-white border-4 border-black rounded-[30px] md:rounded-[40px] p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden relative">
              <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-yellow-400 -mr-12 -mt-12 md:-mr-16 md:-mt-16 rounded-full border-4 border-black z-0"></div>
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-8">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group">
                  <span className="font-black text-4xl md:text-5xl uppercase italic">{formData.name?.charAt(0) || '?'}</span>
                </div>
                <div className="text-center md:text-left flex-1">
                  {isEditing ? (
                    <input type="text" className="text-xl md:text-2xl font-black uppercase italic border-b-4 border-black outline-none w-full bg-yellow-50 px-2 py-1" value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} autoFocus />
                  ) : (
                    <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-none">{user.name}</h3>
                  )}
                  <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                    <span className="px-3 py-1 bg-green-100 border-2 border-black rounded-full text-[8px] md:text-[10px] font-black uppercase flex items-center gap-1.5"><ShieldCheck size={12}/> Terverifikasi</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1 tracking-widest">Email (ID Akun)</label>
                  <div className="w-full bg-zinc-100 border-2 border-zinc-300 p-4 rounded-xl font-bold text-zinc-400 text-sm truncate">{user.email}</div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 ml-1 tracking-widest">No. WhatsApp</label>
                  {isEditing ? (
                    <input type="text" className="w-full bg-yellow-50 border-2 border-black p-4 rounded-xl font-bold outline-none text-sm" value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} />
                  ) : (
                    <div className="w-full bg-zinc-50 border-2 border-black p-4 rounded-xl font-bold text-sm">{user.phone || "Belum ditambahkan"}</div>
                  )}
                </div>
              </div>

              <div className="mt-8 border-t-4 border-dashed border-zinc-100 pt-6 flex flex-col sm:flex-row justify-end gap-3 relative z-10">
                {isEditing ? (
                  <>
                    <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-3 font-black uppercase text-xs text-zinc-400 hover:text-black">Batal</button>
                    <button type="submit" disabled={isSaving} className="bg-black text-white px-8 py-3 rounded-xl font-black uppercase italic text-xs hover:bg-green-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1">
                      {isSaving ? <Loader2 className="animate-spin" size={16}/> : 'Simpan Perubahan'}
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setIsEditing(true)} className="bg-black text-white px-10 py-4 rounded-xl font-black uppercase italic text-xs hover:bg-yellow-400 hover:text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1">Edit Profil</button>
                )}
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}