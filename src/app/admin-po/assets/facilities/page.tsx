"use client";
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { facilityApi } from '@/features/admin-po/services/facilityApi'
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { 
  Plus, Edit2, Trash2, Search, X, Loader2, 
  ShieldCheck, Star, Info 
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function FacilityManagementPage() {
  const { user } = useAuthStore();
  const [facilities, setFacilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [facilityName, setFacilityName] = useState("");
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await facilityApi.getAll();
      setFacilities(data);
    } finally { setLoading(false); }
  };

  const filteredFacilities = useMemo(() => {
    return facilities.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  }, [facilities, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await facilityApi.update(editingId, facilityName);
      } else {
        await facilityApi.create(facilityName);
      }
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Fasilitas armada berhasil disimpan.', type: 'success' });
      setIsModalOpen(false);
      setEditingId(null);
      setFacilityName("");
      loadData();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terjadi kesalahan saat menyimpan fasilitas.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus fasilitas ini?")) {
      try {
        await facilityApi.delete(id);
        setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Fasilitas telah dihapus dari sistem.', type: 'success' });
        loadData();
      } catch (err) {
        setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Fasilitas tidak bisa dihapus karena sedang digunakan oleh armada.', type: 'error' });
      }
    }
  };

  return (
    <div className="p-4 md:p-10 space-y-6 md:y-10 font-sans text-black bg-white min-h-screen">
      <AlertModal 
        {...alertConfig} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />

      {/* HEADER RESPONSIF */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-4 border-black pb-8 bg-white p-6 md:p-8 rounded-2xl md:rounded-4xl shadow-sm gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter">Aset & Fasilitas</h2>
          <div className="flex flex-wrap gap-2 md:gap-4 mt-6">
            <Link href="/admin-po/assets/buses" className="px-4 py-1 border-2 border-zinc-200 rounded-full text-[10px] font-black text-zinc-400 uppercase hover:border-black transition-all">
              Data Bus
            </Link>
            <Link href="/admin-po/assets/terminals" className="px-4 py-1 border-2 border-zinc-200 rounded-full text-[10px] font-black text-zinc-400 uppercase hover:border-black transition-all">
              Terminals
            </Link>
            <span className="px-4 py-1 border-2 border-yellow-400 bg-yellow-400 rounded-full text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              Fasilitas
            </span>
          </div>
        </div>
        <button 
          onClick={() => { setEditingId(null); setFacilityName(""); setIsModalOpen(true); }}
          className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:scale-95"
        >
          <Plus size={20} /> Tambah Fasilitas
        </button>
      </header>

      {/* SEARCH BAR */}
      <div className="relative w-full md:max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
        <input 
          type="text" placeholder="Cari nama fasilitas..."
          className="w-full pl-12 pr-4 py-4 bg-gray-50 border-4 border-black rounded-2xl font-bold outline-none focus:bg-white transition-all shadow-sm"
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* GRID FASILITAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-10">
        {loading ? (
          <div className="col-span-full py-20 text-center animate-pulse font-black uppercase italic text-zinc-300">
            Sinkronisasi Fasilitas...
          </div>
        ) : filteredFacilities.length === 0 ? (
          <div className="col-span-full py-20 text-center font-black uppercase italic text-zinc-300">
            Tidak ada fasilitas ditemukan.
          </div>
        ) : filteredFacilities.map((f) => {
          const isGlobal = f.poBus === null;
          return (
            <div key={f.id} className="bg-white border-4 border-black rounded-3xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] group hover:-translate-y-1 transition-all relative overflow-hidden flex flex-col justify-between h-full">
              <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full opacity-10 ${isGlobal ? 'bg-blue-500' : 'bg-yellow-500'}`}></div>
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2 py-0.5 rounded border-2 border-black text-[8px] font-black uppercase ${isGlobal ? 'bg-blue-100 text-blue-800' : 'bg-yellow-400'}`}>
                    {isGlobal ? 'Sistem Umum' : 'Privat PO'}
                  </div>
                  {isGlobal ? <ShieldCheck size={18} className="text-blue-500" /> : <Star size={18} className="text-yellow-500" />}
                </div>
                <h3 className="text-xl font-black uppercase italic truncate mb-6">{f.name}</h3>
              </div>

              <div className="flex gap-2">
                {!isGlobal ? (
                  <>
                    <button onClick={() => { setEditingId(f.id); setFacilityName(f.name); setIsModalOpen(true); }} className="flex-1 py-2 bg-zinc-100 border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all flex items-center justify-center gap-1">
                      <Edit2 size={12} /> Edit
                    </button>
                    <button onClick={() => handleDelete(f.id)} className="p-2 border-2 border-red-600 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all flex items-center justify-center">
                      <Trash2 size={14} />
                    </button>
                  </>
                ) : (
                  <div className="flex-1 py-2 bg-zinc-50 border-2 border-zinc-100 rounded-xl font-black text-[8px] uppercase text-zinc-400 italic flex items-center justify-center gap-1">
                    <Info size={10} /> Fasilitas Standar
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL EDITOR RESPONSIF */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-3xl md:rounded-[48px] w-full max-w-lg shadow-[12px_12px_0px_0px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in duration-300 my-auto">
            <header className="bg-yellow-400 p-6 md:p-8 border-b-4 border-black flex justify-between items-center text-black">
              <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter truncate pr-4">
                {editingId ? 'Edit Fasilitas' : 'Fasilitas Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white transition-all hover:rotate-90">
                <X size={20} />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-6 text-black">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Nama Fasilitas Armada</label>
                <input required autoFocus className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black text-lg md:text-xl outline-none focus:bg-white transition-all" placeholder="Contoh: Kursi Pijat" value={facilityName} onChange={(e) => setFacilityName(e.target.value)} />
              </div>
              <div className="bg-zinc-50 p-4 rounded-2xl border-2 border-dashed border-black/10">
                <p className="text-[9px] md:text-[10px] font-bold text-zinc-500 italic uppercase leading-tight">
                  * Fasilitas yang Anda buat hanya akan muncul untuk armada milik PO Anda sendiri.
                </p>
              </div>
              <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full md:w-auto font-black uppercase text-xs text-zinc-400 px-8 py-4">Batal</button>
                <button type="submit" disabled={isSubmitting || !facilityName} className="w-full md:w-auto bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:bg-yellow-400 hover:text-black transition-all flex items-center justify-center gap-2 disabled:opacity-20">
                  {isSubmitting && <Loader2 className="animate-spin size-4" />} SIMPAN FASILITAS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}