"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { superAdminAssetApi } from '@/features/admin-super/services/assetApi';
import { poApi } from '@/features/admin-super/services/poApi';
import { Bus, BusType, Facility, PoBus } from '@/features/admin-super/types';
import { useSuperAdminStore } from '@/features/admin-super/store/useSuperAdminStore';

// Kita bisa mendaur ulang (reuse) komponen Editor dan Image Manager dari Admin PO!
import SeatLayoutEditor from '@/features/admin-po/components/SeatLayoutEditor';
import BusImageManager from '@/features/admin-po/components/BusImageManager';

import { Plus, Edit2, Trash2, X, Loader2, Bus as BusIcon, Settings2, Star, Globe, Building2, ChevronDown } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

const generateEmptyGrid = (r: number, c: number) => {
  return Array.from({ length: r }, () => 
    Array.from({ length: c }, () => ({ type: 'empty' as 'empty', label: '' }))
  );
};

export default function SuperAdminBusPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [pos, setPos] = useState<PoBus[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State Global dari Zustand
  const { activePoId, setActivePoId } = useSuperAdminStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // State Modal & Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [activeBusId, setActiveBusId] = useState<string | null>(null);
  const [busImages, setBusImages] = useState<any[]>([]);

  // State Dinamis untuk Tipe Bus & Fasilitas di dalam Form
  const [formBusTypes, setFormBusTypes] = useState<BusType[]>([]);
  const [formFacilities, setFormFacilities] = useState<Facility[]>([]);

  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' });

  const [formData, setFormData] = useState({
    name: "", capacity: 20, busTypeId: "", facilityIds: [] as string[],
    poBusId: "", // Target PO untuk Bus
    seatLayout: { rows: 10, cols: 5, grid: generateEmptyGrid(10, 5) },
    images: [] as any[]
  });

  useEffect(() => { loadInitialData(); }, []);

  // Fetch daftar bus saat filter PO dari header berubah
  useEffect(() => { loadBuses(); }, [activePoId]);

  // Fetch Tipe & Fasilitas DINAMIS ketika PO di dalam form berubah
  useEffect(() => {
    if (formData.poBusId) {
      Promise.all([
        superAdminAssetApi.getBusTypes(formData.poBusId),
        superAdminAssetApi.getFacilities(formData.poBusId)
      ]).then(([types, facs]) => {
        setFormBusTypes(types);
        setFormFacilities(facs);
        // Reset pilihan jika ternyata tipe/fasilitas tidak valid di PO baru
        setFormData(prev => ({
          ...prev,
          busTypeId: types.some(t => t.id === prev.busTypeId) ? prev.busTypeId : "",
          facilityIds: prev.facilityIds.filter(id => facs.some(f => f.id === id))
        }));
      }).catch(console.error);
    } else {
      setFormBusTypes([]);
      setFormFacilities([]);
    }
  }, [formData.poBusId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const poData = await poApi.getAllPOs();
      setPos(poData);
      await loadBuses();
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  const loadBuses = async () => {
    try {
      setLoading(true);
      const data = await superAdminAssetApi.getBuses(activePoId);
      setBuses(data);
    } finally { setLoading(false); }
  };

  const handleCapacityChange = (val: number) => {
    setFormData(prev => ({ ...prev, capacity: val }));
  };

  const resizeGrid = (newRows: number, newCols: number) => {
    const currentGrid = formData.seatLayout.grid || [];
    const updatedGrid = Array.from({ length: newRows }, (_, r) => 
      Array.from({ length: newCols }, (_, c) => currentGrid[r]?.[c] || { type: 'empty' as 'empty', label: '' })
    );
    setFormData(prev => ({
      ...prev,
      seatLayout: { ...prev.seatLayout, rows: newRows, cols: newCols, grid: updatedGrid }
    }));
  };

  const handleAddImage = async (imgData: { url: string; type: string }) => {
    try {
      if (editingBus) {
        const newImg = await superAdminAssetApi.addBusImage(editingBus.id, imgData);
        setBusImages(prev => [...prev, newImg]);
      } else {
        const tempId = `temp-${Date.now()}`;
        setBusImages(prev => [...prev, { ...imgData, id: tempId }]);
        setFormData(prev => ({ ...prev, images: [...(prev.images || []), imgData] }));
      }
    } catch (err) { console.error(err); }
  };

  const handleRemoveImage = async (id: string, url: string) => {
    if (id && !id.startsWith('temp-')) {
      if (confirm("Hapus foto ini dari database?")) {
        try {
          await superAdminAssetApi.deleteBusImage(id);
          setBusImages(prev => prev.filter(img => img.id !== id));
        } catch (err) { setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal menghapus foto.', type: 'error' }); }
      }
    } else {
      setBusImages(prev => prev.filter(img => img.url !== url));
      setFormData(prev => ({ ...prev, images: prev.images.filter((img: any) => img.url !== url) }));
    }
  };

  const seatCount = useMemo(() => {
    return formData.seatLayout.grid.flat().filter((c: any) => c?.type === 'seat').length;
  }, [formData.seatLayout.grid]);

  const canSave = useMemo(() => {
    return seatCount === formData.capacity && formData.name && formData.busTypeId && formData.poBusId;
  }, [seatCount, formData.capacity, formData.name, formData.busTypeId, formData.poBusId]);

  const openForm = (bus?: Bus) => {
    if (bus) {
      setEditingBus(bus);
      setBusImages(bus.images || []);
      const layout = bus.seatLayout as any;
      setFormData({
        name: bus.name, capacity: bus.capacity, 
        poBusId: bus.poBus.id,
        busTypeId: bus.busType?.id || "",
        facilityIds: bus.facilities?.map(f => f.id) || [],
        seatLayout: layout?.grid ? layout : { rows: 10, cols: 5, grid: generateEmptyGrid(10, 5) },
        images: bus.images || []
      });
    } else {
      setEditingBus(null);
      setBusImages([]);
      setFormData({
        name: "", capacity: 20, 
        poBusId: activePoId === 'ALL' ? "" : activePoId, // Jika mode global, biarkan kosong agar dipaksa memilih
        busTypeId: "", facilityIds: [],
        seatLayout: { rows: 10, cols: 5, grid: generateEmptyGrid(10, 5) },
        images: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setIsSubmitting(true);
    try {
      if (editingBus) {
        await superAdminAssetApi.updateBus(editingBus.id, formData);
        await superAdminAssetApi.updateBusLayout(editingBus.id, formData.seatLayout);
      } else {
        await superAdminAssetApi.createBus(formData);
      }
      setAlertConfig({ isOpen: true, title: 'Berhasil', message: 'Data armada berhasil disimpan.', type: 'success' });
      setIsModalOpen(false);
      loadBuses();
    } catch (err) { 
      setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal menyimpan armada. Pastikan input valid.', type: 'error' });
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="space-y-6 md:space-y-8 font-sans text-black animate-in fade-in duration-500 pb-10">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <header className="border-b-4 border-black pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-none">Armada Bus</h1>
          <p className="text-zinc-500 font-bold text-[10px] md:text-sm uppercase tracking-widest mt-2">Manajemen Kendaraan & Denah</p>
        </div>

        <div className="bg-yellow-400 p-4 border-4 border-black rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-2 min-w-[280px]">
          <label className="text-[10px] font-black uppercase tracking-widest text-black/70 flex items-center gap-1.5">
            <Globe size={12} /> Filter Tampilan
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

      <div className="flex justify-end">
        <button 
          onClick={() => openForm()}
          className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-2xl font-black uppercase italic flex items-center justify-center gap-2 hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1"
        >
          <Plus size={18} /> Registrasi Bus Baru
        </button>
      </div>

      {/* TABEL DATA BUS */}
      <div className="bg-white border-4 border-black rounded-2xl md:rounded-4xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-[0.2em]">
            <tr>
              <th className="p-6">Unit / Foto</th>
              <th className="p-6">Nama Armada</th>
              <th className="p-6">Status Kepemilikan</th>
              <th className="p-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-zinc-100">
            {loading ? (
              <tr><td colSpan={4} className="p-20 text-center font-black animate-pulse text-zinc-300 uppercase">Sinkronisasi Data...</td></tr>
            ) : buses.length === 0 ? (
              <tr><td colSpan={4} className="p-20 text-center font-black uppercase text-zinc-300 italic">Data bus kosong.</td></tr>
            ) : buses.map(bus => {
              const frontImg = bus.images?.find(img => img.type === 'front')?.url;
              return (
                <tr key={bus.id} onClick={() => setActiveBusId(bus.id)} className={`cursor-pointer transition-all ${activeBusId === bus.id ? 'bg-yellow-50' : 'hover:bg-zinc-50'}`}>
                  <td className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-10 md:w-20 md:h-12 bg-zinc-100 border-2 border-black rounded-lg overflow-hidden shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        {frontImg ? <img src={frontImg} className="w-full h-full object-cover" alt="Bus" /> : <div className="w-full h-full flex items-center justify-center"><BusIcon size={16}/></div>}
                      </div>
                      <span className="font-black text-[10px] md:text-xs uppercase text-zinc-400">#{bus.id.split('-').pop()}</span>
                    </div>
                  </td>
                  <td className="p-6 font-black uppercase italic text-sm md:text-base">{bus.name}</td>
                  <td className="p-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-400 border-2 border-black rounded-lg text-[9px] font-black uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                       <Building2 size={12}/> PO: {bus.poBus?.name}
                    </div>
                  </td>
                  <td className="p-6 text-right space-x-2">
                    <button onClick={(e) => { e.stopPropagation(); openForm(bus); }} className="p-2 bg-white border-2 border-black rounded-lg hover:bg-yellow-400 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"><Edit2 size={14}/></button>
                    <button onClick={async (e) => { e.stopPropagation(); if(confirm("Hapus armada ini?")) { await superAdminAssetApi.deleteBus(bus.id); loadBuses(); } }} className="p-2 bg-white border-2 border-black rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"><Trash2 size={14}/></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL EDITOR BUS */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-2 md:p-6 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-[2rem] md:rounded-4xl w-full max-w-7xl shadow-[12px_12px_0px_0px_rgba(0,0,0,0.5)] my-auto overflow-hidden animate-in zoom-in duration-300">
            <header className="bg-yellow-400 p-6 md:p-8 border-b-4 border-black flex justify-between items-center sticky top-0 z-10">
              <h3 className="text-xl md:text-3xl font-black uppercase italic tracking-tighter underline truncate pr-4">Layout Master: {formData.name || 'Unit Baru'}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full border-2 border-white shrink-0 hover:rotate-90 transition-transform"><X/></button>
            </header>
            
            <form onSubmit={handleSubmit} className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
              {/* KOLOM KIRI: KONFIGURASI */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-zinc-50 p-6 rounded-3xl border-4 border-black space-y-4">
                   <h4 className="font-black uppercase text-xs flex items-center gap-2 underline decoration-yellow-400"><Settings2 size={14}/> Konfigurasi Unit</h4>
                   
                   {!editingBus && (
                     <select 
                       required 
                       value={formData.poBusId} 
                       onChange={e => setFormData({...formData, poBusId: e.target.value})}
                       className="w-full p-4 border-2 border-black rounded-xl font-black text-xs uppercase bg-yellow-400 outline-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                     >
                       <option value="">-- Pilih PO Pemilik Bus --</option>
                       {pos.map(po => <option key={po.id} value={po.id}>PO: {po.name}</option>)}
                     </select>
                   )}

                   <input required className="w-full p-4 border-2 border-black rounded-xl font-bold outline-none focus:bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nama Bus (Contoh: K360IB)" disabled={!formData.poBusId} />
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <select required disabled={!formData.poBusId || formBusTypes.length === 0} className="w-full p-4 border-2 border-black rounded-xl font-bold bg-white outline-none disabled:opacity-50" value={formData.busTypeId} onChange={e => setFormData({...formData, busTypeId: e.target.value})}>
                        <option value="">Pilih Tipe</option>
                        {formBusTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                      <div className="relative">
                        <input type="number" required min="1" disabled={!formData.poBusId} className="w-full p-4 border-2 border-black rounded-xl font-bold outline-none focus:bg-white disabled:opacity-50" value={formData.capacity} onChange={e => handleCapacityChange(parseInt(e.target.value) || 0)} />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-zinc-400 pointer-events-none">Seat</span>
                      </div>
                   </div>
                </div>

                <div className="bg-zinc-50 p-6 rounded-3xl border-4 border-black space-y-4 max-h-60 overflow-y-auto custom-scrollbar">
                   <h4 className="font-black uppercase text-xs flex items-center gap-2 underline decoration-yellow-400"><Star size={14}/> Fasilitas</h4>
                   {!formData.poBusId ? (
                     <p className="text-xs font-bold text-zinc-400 italic">Pilih PO terlebih dahulu.</p>
                   ) : formFacilities.length === 0 ? (
                     <p className="text-xs font-bold text-zinc-400 italic">Belum ada fasilitas terdaftar.</p>
                   ) : (
                     <div className="flex flex-col gap-2">
                       {formFacilities.map(facility => (
                         <label key={facility.id} className="flex items-center gap-3 p-2 border-2 rounded-xl cursor-pointer hover:bg-yellow-100 transition-colors">
                           <input type="checkbox" className="w-4 h-4 accent-black" checked={formData.facilityIds.includes(facility.id)}
                             onChange={(e) => {
                               if (e.target.checked) setFormData(prev => ({ ...prev, facilityIds: [...prev.facilityIds, facility.id] }));
                               else setFormData(prev => ({ ...prev, facilityIds: prev.facilityIds.filter(id => id !== facility.id) }));
                             }}
                           />
                           <span className="text-xs font-bold uppercase">{facility.name}</span>
                         </label>
                       ))}
                     </div>
                   )}
                </div>

                <div className={`p-6 rounded-3xl border-4 border-black text-center transition-all ${seatCount === formData.capacity ? 'bg-green-400' : 'bg-red-500 text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'}`}>
                   <p className="text-[10px] font-black uppercase opacity-80 mb-1">Status Denah</p>
                   <p className="text-lg font-black uppercase italic tracking-tighter leading-none">{seatCount} / {formData.capacity} Seat</p>
                </div>
              </div>

              {/* KOLOM KANAN: GRID EDITOR & IMAGE */}
              <div className="lg:col-span-8 space-y-8">
                <div className="bg-white border-4 border-black p-4 md:p-6 rounded-3xl flex flex-col sm:flex-row items-center gap-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <div className="flex gap-4">
                    <div>
                      <label className="block text-[8px] font-black uppercase text-zinc-500 mb-1">Baris</label>
                      <input type="number" min="1" max="25" className="w-16 p-3 border-2 border-black rounded-xl font-black text-center text-lg outline-none" value={formData.seatLayout.rows} onChange={(e) => resizeGrid(parseInt(e.target.value) || 1, formData.seatLayout.cols)} />
                    </div>
                    <div>
                      <label className="block text-[8px] font-black uppercase text-zinc-500 mb-1">Kolom</label>
                      <input type="number" min="1" max="10" className="w-16 p-3 border-2 border-black rounded-xl font-black text-center text-lg outline-none" value={formData.seatLayout.cols} onChange={(e) => resizeGrid(formData.seatLayout.rows, parseInt(e.target.value) || 1)} />
                    </div>
                  </div>
                  <p className="flex-1 text-[8px] md:text-[10px] font-bold text-zinc-500 uppercase italic leading-tight">* Perubahan ukuran grid akan mempertahankan posisi kursi yang sudah ada.</p>
                </div>

                <div className="bg-zinc-100 border-4 border-black rounded-3xl md:rounded-4xl p-4 md:p-10 overflow-x-auto shadow-inner">
                  <SeatLayoutEditor layout={formData.seatLayout} onChange={(l: any) => setFormData({...formData, seatLayout: l})} />
                </div>
                
                <BusImageManager images={busImages} onAdd={handleAddImage} onRemove={handleRemoveImage} />
              </div>

              {/* FOOTER MODAL */}
              <div className="lg:col-span-12 flex flex-col md:flex-row justify-end gap-4 md:gap-6 pt-6 border-t-4 border-zinc-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 font-black uppercase text-xs text-zinc-400 hover:text-black">Batal</button>
                <button type="submit" disabled={!canSave || isSubmitting} className={`w-full md:w-auto px-12 py-5 rounded-2xl md:rounded-4xl font-black uppercase italic border-4 border-black transition-all ${canSave ? 'bg-yellow-400 hover:bg-black hover:text-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-1' : 'bg-zinc-200 text-zinc-400 opacity-50 cursor-not-allowed'}`}>
                   {isSubmitting ? <Loader2 className="animate-spin mx-auto" /> : 'Simpan Armada'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}