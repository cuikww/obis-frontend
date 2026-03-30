"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { terminalApi } from '@/features/admin-po/services/terminalApi';
import { Terminal, Region } from '@/features/admin-po/types';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { MapPin, Plus, Edit2, Trash2, Search, X, Loader2 } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function TerminalPage() {
  const { user } = useAuthStore();
  const [terminals, setTerminals] = useState<Terminal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTerminal, setSelectedTerminal] = useState<Terminal | null>(null);
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [regencies, setRegencies] = useState<Region[]>([]);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });
  
  const [formData, setFormData] = useState({
    name: "", address: "", provinceCode: "", provinceName: "", cityCode: "", cityName: ""
  });

  useEffect(() => {
    loadTerminals();
    loadProvinces();
  }, []);

  const loadTerminals = async () => {
    try {
      setLoading(true);
      const data = await terminalApi.getAll();
      setTerminals(data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  const loadProvinces = async () => {
    try {
      const data = await terminalApi.getProvinces();
      setProvinces(data);
    } catch (err) { console.error(err); }
  };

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

  const handleEditOpen = async (terminal: Terminal) => {
    setSelectedTerminal(terminal);
    setFormData({
      name: terminal.name, address: terminal.address, provinceCode: terminal.provinceCode,
      provinceName: terminal.provinceName, cityCode: terminal.cityCode, cityName: terminal.cityName
    });
    setIsModalOpen(true);
    try {
      const data = await terminalApi.getRegencies(terminal.provinceCode);
      setRegencies(data);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus terminal ini?")) return;
    try {
      await terminalApi.delete(id);
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Terminal berhasil dihapus.', type: 'success' });
      loadTerminals();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Terminal sedang digunakan dalam jadwal aktif.', type: 'error' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (selectedTerminal) {
        await terminalApi.update(selectedTerminal.id, formData);
      } else {
        await terminalApi.create(formData);
      }
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data terminal berhasil disimpan.', type: 'success' });
      setIsModalOpen(false);
      loadTerminals();
      resetForm();
    } catch (err: any) {
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal menyimpan data terminal.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedTerminal(null);
    setRegencies([]);
    setFormData({ name: "", address: "", provinceCode: "", provinceName: "", cityCode: "", cityName: "" });
  };

  const filteredTerminals = terminals.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.cityName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 font-sans text-black min-h-screen bg-zinc-50">
      <AlertModal 
        isOpen={alertConfig.isOpen} 
        title={alertConfig.title} 
        message={alertConfig.message} 
        type={alertConfig.type} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />

      {/* HEADER RESPONSIF */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-4 border-black pb-8 bg-white p-6 md:p-8 rounded-2xl md:rounded-4xl shadow-sm gap-6">
        <div className="w-full">
          <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter">Aset & Fasilitas</h2>
          <div className="flex flex-wrap gap-2 md:gap-4 mt-6">
            <Link href="/admin-po/assets/buses" className="px-4 py-1.5 border-2 border-zinc-200 rounded-full text-[10px] font-black text-zinc-400 uppercase hover:border-black hover:text-black transition-all">
              Data Bus
            </Link>
            <span className="px-4 py-1.5 border-2 border-yellow-400 bg-yellow-400 rounded-full text-[10px] font-black uppercase cursor-default shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              Rute & Terminal
            </span>
            <Link href="/admin-po/assets/facilities" className="px-4 py-1.5 border-2 border-zinc-200 rounded-full text-[10px] font-black text-zinc-400 uppercase hover:border-black hover:text-black transition-all">
              Fasilitas
            </Link>
          </div>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"
        >
          <Plus size={20} /> <span className="text-sm">Tambah Terminal</span>
        </button>
      </header>

      {/* SEARCH BAR */}
      <div className="relative w-full md:max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input 
          type="text" placeholder="Cari terminal atau kota..."
          className="w-full pl-12 pr-4 py-4 bg-white border-4 border-black rounded-2xl font-bold outline-none focus:bg-yellow-50 transition-all shadow-sm text-sm"
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* GRID TERMINAL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 pb-10">
        {loading ? (
          <div className="col-span-full py-20 text-center">
            <Loader2 className="animate-spin mx-auto text-yellow-400 mb-4" size={48} />
            <p className="font-black uppercase italic text-gray-300 animate-pulse text-xl">Memuat Aset Terminal...</p>
          </div>
        ) : filteredTerminals.length === 0 ? (
          <div className="col-span-full py-20 text-center border-4 border-dashed border-zinc-300 rounded-3xl bg-white">
            <p className="font-black uppercase italic text-gray-300">Tidak ada terminal ditemukan.</p>
          </div>
        ) : filteredTerminals.map((terminal) => {
          const isOwned = terminal.poBus?.id === user?.poBusId;
          return (
            <div key={terminal.id} className="bg-white border-4 border-black rounded-3xl md:rounded-4xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between group hover:-translate-y-1 transition-all">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-3 py-1 rounded-full border-2 border-black text-[9px] font-black uppercase ${isOwned ? 'bg-yellow-400' : 'bg-gray-100 text-gray-500'}`}>
                    {isOwned ? 'Aset Anda' : 'Terminal Umum'}
                  </div>
                  <MapPin className={isOwned ? 'text-black' : 'text-gray-300'} size={20} />
                </div>
                <h3 className="text-xl font-black uppercase leading-tight mb-2 underline decoration-yellow-400 decoration-4 underline-offset-4">{terminal.name}</h3>
                <p className="text-[10px] font-black text-gray-400 uppercase italic mb-4">{terminal.cityName}, {terminal.provinceName}</p>
                <p className="text-sm font-bold text-gray-700 line-clamp-2 leading-relaxed">{terminal.address}</p>
              </div>
              
              {isOwned && (
                <div className="mt-6 pt-4 border-t-2 border-gray-100 flex gap-3 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditOpen(terminal)} className="flex-1 py-2.5 bg-zinc-100 border-2 border-black rounded-xl font-black text-[10px] uppercase hover:bg-black hover:text-white transition-all flex items-center justify-center gap-1.5">
                    <Edit2 size={12} /> Edit
                  </button>
                  <button onClick={() => handleDelete(terminal.id)} className="flex-1 py-2.5 border-2 border-red-600 text-red-600 rounded-xl font-black text-[10px] uppercase hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-1.5">
                    <Trash2 size={12} /> Hapus
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL EDITOR RESPONSIF */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-[32px] md:rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,0.3)] animate-in zoom-in my-auto">
            <header className="bg-yellow-400 p-6 md:p-8 border-b-4 border-black flex justify-between items-center">
              <h3 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter truncate pr-4">
                {selectedTerminal ? 'Edit Terminal' : 'Registrasi Terminal Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-transform shrink-0"><X size={20}/></button>
            </header>
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4 md:space-y-6 text-black">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-gray-400 ml-1 underline decoration-yellow-400">Nama Terminal</label>
                  <input required className="w-full p-4 bg-gray-50 border-2 border-black rounded-xl font-bold focus:bg-white transition-all outline-none text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Contoh: Terminal Mandalika" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-gray-400 ml-1 underline decoration-yellow-400">Provinsi</label>
                  <select required className="w-full p-4 bg-gray-50 border-2 border-black rounded-xl font-bold outline-none cursor-pointer text-sm" value={formData.provinceCode} onChange={e => handleProvinceChange(e.target.value)}>
                    <option value="">Pilih Provinsi</option>
                    {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-gray-400 ml-1 underline decoration-yellow-400">Kota/Kabupaten</label>
                  <select required disabled={!formData.provinceCode} className="w-full p-4 bg-gray-50 border-2 border-black rounded-xl font-bold outline-none cursor-pointer disabled:bg-zinc-200 disabled:cursor-not-allowed text-sm" value={formData.cityCode.replace('.', '')} onChange={e => handleCityChange(e.target.value)}>
                    <option value="">Pilih Kota</option>
                    {regencies.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-gray-400 ml-1 underline decoration-yellow-400">Alamat Lengkap</label>
                  <textarea required rows={3} className="w-full p-4 bg-gray-50 border-2 border-black rounded-xl font-bold resize-none outline-none focus:bg-white transition-all text-sm" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Jl. Raya KM 10..." />
                </div>
              </div>
              <div className="flex flex-col-reverse md:flex-row justify-end gap-4 pt-4 border-t-2 border-zinc-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full md:w-auto px-8 py-3 font-black uppercase text-xs text-zinc-400 hover:text-black">Batal</button>
                <button type="submit" disabled={isSubmitting} className="w-full md:w-auto bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:bg-yellow-400 hover:text-black transition-all flex items-center justify-center gap-2 active:translate-y-1 active:shadow-none">
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : 'Simpan Terminal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}