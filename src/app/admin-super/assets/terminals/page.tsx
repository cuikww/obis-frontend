"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { superAdminAssetApi } from '@/features/admin-super/services/assetApi';
import { poApi } from '@/features/admin-super/services/poApi';
import { terminalApi } from '@/features/admin-po/services/terminalApi'; // Menggunakan API provinsi dari Admin PO
import { Terminal, PoBus } from '@/features/admin-super/types';
import { useSuperAdminStore } from '@/features/admin-super/store/useSuperAdminStore';
import { Plus, Edit2, Trash2, Search, X, Loader2, MapPin, Globe, Building2, ChevronDown ,Eye} from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function SuperAdminTerminalsPage() {
  const [terminals, setTerminals] = useState<Terminal[]>([]);
  const [pos, setPos] = useState<PoBus[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [regencies, setRegencies] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // Mengambil state global dari Zustand
  const { activePoId, setActivePoId } = useSuperAdminStore();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({ 
    name: "", address: "", provinceCode: "", provinceName: "", 
    cityCode: "", cityName: "", targetPoId: "ALL" 
  });
  
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  useEffect(() => { 
    loadInitialData(); 
  }, []);

  useEffect(() => { 
    loadTerminals(); 
  }, [activePoId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [poData, provData] = await Promise.all([
        poApi.getAllPOs(),
        terminalApi.getProvinces()
      ]);
      setPos(poData);
      setProvinces(provData);
      await loadTerminals();
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  const loadTerminals = async () => {
    try {
      setLoading(true);
      const data = await superAdminAssetApi.getTerminals(activePoId);
      setTerminals(data);
    } catch (err) {
      console.error("Gagal memuat terminal:", err);
    } finally { 
      setLoading(false); 
    }
  };

  const filteredData = useMemo(() => {
    return terminals.filter(t => 
      t.name.toLowerCase().includes(search.toLowerCase()) || 
      t.cityName.toLowerCase().includes(search.toLowerCase())
    );
  }, [terminals, search]);

  const handleProvinceChange = async (id: string) => {
    const selected = provinces.find(p => p.id === id);
    setFormData({ ...formData, provinceCode: id, provinceName: selected?.name || "", cityCode: "", cityName: "" });
    setRegencies([]);
    if (id) {
      try {
        const data = await terminalApi.getRegencies(id);
        setRegencies(data);
      } catch (err) { console.error(err); }
    }
  };

  const handleCityChange = (id: string) => {
    const selected = regencies.find(r => r.id === id);
    let formattedCode = id;
    if (id.length === 4 && !id.includes('.')) {
      formattedCode = `${id.substring(0, 2)}.${id.substring(2)}`;
    }
    setFormData({ ...formData, cityCode: formattedCode, cityName: selected?.name || "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        address: formData.address,
        provinceCode: formData.provinceCode,
        provinceName: formData.provinceName,
        cityCode: formData.cityCode,
        cityName: formData.cityName,
        poBusId: formData.targetPoId === 'ALL' ? undefined : formData.targetPoId
      };

      if (editingId) {
        await superAdminAssetApi.updateTerminal(editingId, payload);
      } else {
        await superAdminAssetApi.createTerminal(payload);
      }
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data terminal tersimpan.', type: 'success' });
      setIsModalOpen(false);
      loadTerminals();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal menyimpan terminal.', type: 'error' });
    } finally { setIsSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Hapus terminal ini?")) {
      try {
        await superAdminAssetApi.deleteTerminal(id);
        setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Terminal dihapus.', type: 'success' });
        loadTerminals();
      } catch (err) {
        setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terminal sedang digunakan di Jadwal Trip aktif.', type: 'error' });
      }
    }
  };

  const openForm = async (item?: Terminal) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        name: item.name, address: item.address, 
        provinceCode: item.provinceCode, provinceName: item.provinceName, 
        cityCode: item.cityCode, cityName: item.cityName,
        targetPoId: item.poBus?.id || "ALL"
      });
      // Fetch regencies for editing mode
      try {
        const data = await terminalApi.getRegencies(item.provinceCode);
        setRegencies(data);
      } catch (err) { console.error(err); }
    } else {
      setEditingId(null);
      setRegencies([]);
      setFormData({ 
        name: "", address: "", provinceCode: "", provinceName: "", 
        cityCode: "", cityName: "", targetPoId: activePoId 
      });
    }
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 md:space-y-8 font-sans text-black animate-in fade-in duration-500 pb-10">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />

      <header className="border-b-4 border-black pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-none">Terminal</h1>
          <p className="text-zinc-500 font-bold text-[10px] md:text-sm uppercase tracking-widest mt-2">Manajemen Rute & Lokasi Super Admin</p>
        </div>

        <div className="bg-yellow-400 p-4 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-2 min-w-[280px]">
          <label className="text-[10px] font-black uppercase tracking-widest text-black/70 flex items-center gap-1.5">
            <Eye size={12} /> Filter Tampilan & Otoritas
          </label>
          <div className="relative">
            <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full bg-white border-4 border-black rounded-xl px-4 py-3 font-black text-xs uppercase flex items-center justify-between shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2">
                {activePoId === 'ALL' ? <Globe size={16} className="text-blue-500"/> : <Building2 size={16} className="text-yellow-500"/>}
                <span className="truncate">{activePoId === 'ALL' ? 'Mode Global (Semua PO)' : pos.find(p => p.id === activePoId)?.name || 'Pilih PO...'}</span>
              </div>
              <ChevronDown size={16} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden z-50 flex flex-col">
                <button onClick={() => { setActivePoId('ALL'); setIsDropdownOpen(false); }} className="px-4 py-3 text-left font-black text-xs uppercase border-b-4 border-black hover:bg-yellow-400 flex items-center gap-2 transition-colors">
                  <Globe size={16} className="text-blue-500"/> Sistem Umum (Global)
                </button>
                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                  {pos.map(po => (
                    <button key={po.id} onClick={() => { setActivePoId(po.id); setIsDropdownOpen(false); }} className="w-full px-4 py-3 text-left font-black text-xs uppercase border-b-4 border-black last:border-0 hover:bg-yellow-400 flex items-center gap-2 transition-colors">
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
          <input type="text" placeholder="Cari terminal atau kota..." className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-bold outline-none shadow-sm text-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => openForm()} className="bg-black text-white px-8 py-4 rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 whitespace-nowrap">
          <Plus size={18} /> Tambah Terminal
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center font-black uppercase italic text-zinc-300 animate-pulse">Memuat Data...</div>
        ) : filteredData.length === 0 ? (
          <div className="col-span-full py-20 text-center font-black uppercase italic text-zinc-300 border-4 border-dashed border-zinc-200 rounded-3xl">Kosong.</div>
        ) : filteredData.map((t) => {
          const isGlobal = t.poBus === null;
          return (
            <div key={t.id} className="bg-white border-4 border-black rounded-3xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] group hover:-translate-y-1 transition-all relative flex flex-col justify-between min-h-[240px]">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2 py-0.5 rounded border-2 border-black text-[8px] font-black uppercase ${isGlobal ? 'bg-blue-100 text-blue-800' : 'bg-yellow-400'}`}>
                    {isGlobal ? 'Umum' : `PO: ${t.poBus?.name}`}
                  </div>
                  <MapPin size={18} className="text-zinc-300" />
                </div>
                <h3 className="text-xl font-black uppercase leading-tight mb-2 underline decoration-yellow-400 decoration-4 underline-offset-4">{t.name}</h3>
                <p className="text-[10px] font-black text-zinc-400 uppercase italic mb-2">{t.cityName}, {t.provinceName}</p>
                <p className="text-[11px] font-bold text-zinc-600 line-clamp-2 leading-relaxed">{t.address}</p>
              </div>

              <div className="flex gap-2 mt-6">
                <button onClick={() => openForm(t)} className="flex-1 py-2 bg-zinc-100 border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all flex items-center justify-center gap-1">
                  <Edit2 size={12} /> Edit
                </button>
                <button onClick={() => handleDelete(t.id)} className="p-2 bg-white border-2 border-red-600 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-[2rem] md:rounded-[40px] w-full max-w-2xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in my-auto">
            <header className="bg-yellow-400 p-6 md:p-8 border-b-4 border-black flex justify-between items-center">
              <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter truncate pr-4">{editingId ? 'Edit Terminal' : 'Terminal Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white hover:rotate-90 transition-transform shrink-0"><X size={20}/></button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4">
              
              {!editingId && (
                <div className="space-y-1.5 mb-4">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Kepemilikan Aset</label>
                  <select value={formData.targetPoId} onChange={(e) => setFormData({...formData, targetPoId: e.target.value})} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black text-xs uppercase outline-none cursor-pointer focus:bg-white transition-colors">
                    <option value="ALL">Sistem Umum (Akses Semua PO)</option>
                    {pos.map(po => <option key={po.id} value={po.id}>Privat PO: {po.name}</option>)}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Nama Terminal</label>
                  <input required className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black text-sm outline-none focus:bg-white transition-colors" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Contoh: Terminal Mandalika" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Provinsi</label>
                  <select required className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black outline-none cursor-pointer text-xs" value={formData.provinceCode} onChange={e => handleProvinceChange(e.target.value)}>
                    <option value="">Pilih Provinsi</option>
                    {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Kota/Kabupaten</label>
                  <select required disabled={!formData.provinceCode} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-black outline-none cursor-pointer disabled:opacity-50 text-xs" value={formData.cityCode.replace('.', '')} onChange={e => handleCityChange(e.target.value)}>
                    <option value="">Pilih Kota</option>
                    {regencies.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-zinc-400 ml-1">Alamat Lengkap</label>
                  <textarea required rows={3} className="w-full p-4 bg-zinc-50 border-4 border-black rounded-2xl font-bold text-sm resize-none outline-none focus:bg-white transition-colors" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Jl. Raya KM 10..." />
                </div>
              </div>

              <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-4 border-t-4 border-zinc-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full md:w-auto px-8 py-4 font-black uppercase text-xs text-zinc-400 hover:text-black">Batal</button>
                <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:bg-yellow-400 hover:text-black transition-all disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="animate-spin mx-auto" /> : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}