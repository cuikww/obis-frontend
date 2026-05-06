"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { superAdminAssetApi } from '@/features/admin-super/services/assetApi';
import { poApi } from '@/features/admin-super/services/poApi';
import { Facility, PoBus } from '@/features/admin-super/types';
import { useSuperAdminStore } from '@/features/admin-super/store/useSuperAdminStore';
import { 
  Plus, Edit2, Trash2, Search, X, Loader2, 
  ShieldCheck, Star, Eye, Globe, Building2, ChevronDown
} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function SuperAdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [pos, setPos] = useState<PoBus[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  const { activePoId, setActivePoId } = useSuperAdminStore();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", targetPoId: "ALL" });
  
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  // 1. Ambil daftar PO hanya sekali
  useEffect(() => { 
    poApi.getAllPOs().then(setPos).catch(console.error); 
  }, []);

  // 2. Load Fasilitas ketika Store (activePoId) berubah
  useEffect(() => {
    loadFacilities();
  }, [activePoId]);

  const loadFacilities = async () => {
    try {
      setLoading(true);
      const data = await superAdminAssetApi.getFacilities(activePoId);
      setFacilities(data);
    } catch (err) {
      console.error("Gagal memuat fasilitas:", err);
    } finally { 
      setLoading(false); 
    }
  };

  const filteredFacilities = useMemo(() => {
    return facilities.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
  }, [facilities, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await superAdminAssetApi.updateFacility(editingId, formData.name);
      } else {
        await superAdminAssetApi.createFacility({
          name: formData.name,
          poBusId: formData.targetPoId === 'ALL' ? undefined : formData.targetPoId
        });
      }
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Fasilitas berhasil disimpan.', type: 'success' });
      setIsModalOpen(false);
      loadFacilities();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terjadi kesalahan pada sistem.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Hapus fasilitas ini secara permanen?")) {
      try {
        await superAdminAssetApi.deleteFacility(id);
        setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Fasilitas dihapus.', type: 'success' });
        loadFacilities();
      } catch (err) {
        setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Fasilitas masih digunakan oleh bus.', type: 'error' });
      }
    }
  };

  const openForm = (facility?: Facility) => {
    if (facility) {
      setEditingId(facility.id);
      setFormData({ name: facility.name, targetPoId: facility.poBus?.id || "ALL" });
    } else {
      setEditingId(null);
      setFormData({ name: "", targetPoId: activePoId }); 
    }
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 md:space-y-8 font-sans text-black animate-in fade-in duration-500 pb-10">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      <header className="border-b-4 border-black pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-none">Fasilitas</h1>
          <p className="text-zinc-500 font-bold text-[10px] md:text-sm uppercase tracking-widest mt-2">Manajemen Aset Super Admin</p>
        </div>

        <div className="bg-yellow-400 p-4 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-2 min-w-[280px]">
          <label className="text-[10px] font-black uppercase tracking-widest text-black/70 flex items-center gap-1.5">
            <Eye size={12} /> Filter Tampilan & Otoritas
          </label>
          
          <div className="relative">
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full bg-white border-4 border-black rounded-xl px-4 py-3 font-black text-xs uppercase flex items-center justify-between shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex items-center gap-2">
                {activePoId === 'ALL' ? <Globe size={16} className="text-blue-500"/> : <Building2 size={16} className="text-yellow-500"/>}
                <span className="truncate">
                  {activePoId === 'ALL' ? 'Mode Global (Semua PO)' : pos.find(p => p.id === activePoId)?.name || 'Pilih PO...'}
                </span>
              </div>
              <ChevronDown size={16} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden z-50 flex flex-col">
                <button 
                  onClick={() => { setActivePoId('ALL'); setIsDropdownOpen(false); }}
                  className="px-4 py-3 text-left font-black text-xs uppercase border-b-4 border-black hover:bg-yellow-400 flex items-center gap-2 transition-colors"
                >
                  <Globe size={16} className="text-blue-500"/> Sistem Umum (Global)
                </button>
                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                  {pos.map(po => (
                    <button 
                      key={po.id}
                      onClick={() => { setActivePoId(po.id); setIsDropdownOpen(false); }}
                      className="w-full px-4 py-3 text-left font-black text-xs uppercase border-b-4 border-black last:border-0 hover:bg-yellow-400 flex items-center gap-2 transition-colors"
                    >
                      <Building2 size={16} className="text-yellow-500 shrink-0"/> <span className="truncate">{po.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input 
            type="text" placeholder="Cari nama fasilitas..."
            className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-bold outline-none shadow-sm text-sm"
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={() => openForm()}
          className="bg-black text-white px-8 py-4 rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 whitespace-nowrap"
        >
          <Plus size={18} /> Tambah Fasilitas
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center animate-pulse font-black uppercase italic text-zinc-300">Memuat Data...</div>
        ) : filteredFacilities.length === 0 ? (
          <div className="col-span-full py-20 text-center font-black uppercase italic text-zinc-300 border-4 border-dashed border-zinc-200 rounded-3xl">Kosong.</div>
        ) : filteredFacilities.map((f) => {
          const isGlobal = f.poBus === null;
          return (
            <div key={f.id} className="bg-white border-4 border-black rounded-3xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] group hover:-translate-y-1 transition-all relative overflow-hidden flex flex-col justify-between min-h-[200px]">
              <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full opacity-10 ${isGlobal ? 'bg-blue-500' : 'bg-yellow-500'}`}></div>
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2 py-0.5 rounded border-2 border-black text-[8px] font-black uppercase ${isGlobal ? 'bg-blue-100 text-blue-800' : 'bg-yellow-400'}`}>
                    {isGlobal ? 'Sistem Umum' : `Privat (${f.poBus?.name})`}
                  </div>
                  {isGlobal ? <ShieldCheck size={18} className="text-blue-500" /> : <Star size={18} className="text-yellow-500" />}
                </div>
                <h3 className="text-xl font-black uppercase italic truncate mb-2">{f.name}</h3>
              </div>

              <div className="flex gap-2">
                <button onClick={() => openForm(f)} className="flex-1 py-2 bg-zinc-100 border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all flex items-center justify-center gap-1">
                  <Edit2 size={12} /> Edit
                </button>
                <button onClick={() => handleDelete(f.id)} className="p-2 bg-white border-2 border-red-600 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all flex items-center justify-center">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border-4 border-black rounded-[2rem] w-full max-w-lg shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden animate-in zoom-in duration-300">
            <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter truncate pr-4">
                {editingId ? 'Edit Fasilitas' : 'Fasilitas Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white hover:rotate-90 transition-transform">
                <X size={20} />
              </button>
            </header>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              
              {!editingId && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Kepemilikan Aset</label>
                  <select 
                    value={formData.targetPoId}
                    onChange={(e) => setFormData({...formData, targetPoId: e.target.value})}
                    className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black text-xs uppercase outline-none cursor-pointer focus:bg-white transition-colors"
                  >
                    <option value="ALL">Sistem Umum (Akses Semua PO)</option>
                    {pos.map(po => <option key={po.id} value={po.id}>Privat PO: {po.name}</option>)}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Nama Fasilitas</label>
                <input 
                  required autoFocus 
                  className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black text-lg outline-none focus:bg-white transition-all" 
                  placeholder="Contoh: AC Ekstra" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />
              </div>

              <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 font-black uppercase text-xs text-zinc-400 hover:text-black transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:bg-yellow-400 hover:text-black transition-all disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4 mx-auto" /> : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}