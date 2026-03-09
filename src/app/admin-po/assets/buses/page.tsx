"use client";
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { busApi, Bus, BusType, Facility } from '@/features/admin-po/services/busApi';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import SeatLayoutEditor from '@/features/admin-po/components/SeatLayoutEditor';
import BusImageManager from '@/features/admin-po/components/BusImageManager';
import { Plus, Edit2, Trash2, X, Loader2, Bus as BusIcon, AlertTriangle, CheckCircle2, LayoutGrid, Settings2, Star } from 'lucide-react';

// FIX: Fungsi untuk membuat grid kosong dengan TypeScript inference "as 'empty'"
const generateEmptyGrid = (r: number, c: number) => {
  return Array.from({ length: r }, () => 
    Array.from({ length: c }, () => ({ type: 'empty' as 'empty', label: '' }))
  );
};

export default function BusManagementPage() {
  const { user } = useAuthStore();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [busTypes, setBusTypes] = useState<BusType[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);

  const [activeBus, setActiveBus] = useState<Bus | null>(null);
  const [busImages, setBusImages] = useState<any[]>([]);

  // State awal form
  const [formData, setFormData] = useState({
    name: "", capacity: 20, busTypeId: "", facilityIds: [] as string[],
    seatLayout: { rows: 10, cols: 5, grid: generateEmptyGrid(10, 5) },
    images: [] as any[]
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [busData, types, facs] = await Promise.all([
        busApi.getAll(), busApi.getBusTypes().catch(() => []), busApi.getFacilities().catch(() => [])
      ]);
      setBuses(busData);
      setBusTypes(types);
      setFacilities(facs);
    } finally { setLoading(false); }
  };

  // FUNGSI BARU: Resize grid (Baris dan Kolom)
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

  const handleCapacityChange = (val: number) => {
    setFormData(prev => ({ ...prev, capacity: val }));
  };

  const handleAddImage = async (imgData: { url: string; type: string }) => {
    try {
      if (editingBus) {
        const newImg = await busApi.addImage(editingBus.id, imgData);
        setBusImages(prev => [...prev, newImg]);
      } else {
        const tempId = `temp-${Date.now()}`;
        const newImg = { ...imgData, id: tempId };
        setBusImages(prev => [...prev, newImg]);
        setFormData(prev => ({ ...prev, images: [...(prev.images || []), imgData] }));
      }
    } catch (err) { console.error(err); }
  };

  const handleRemoveImage = async (id: string, url: string) => {
    if (id && !id.startsWith('temp-')) {
      if (confirm("Hapus foto ini?")) {
        try {
          await busApi.deleteImage(id);
          setBusImages(prev => prev.filter(img => img.id !== id));
        } catch (err) { alert("Gagal menghapus."); }
      }
    } else {
      setBusImages(prev => prev.filter(img => img.url !== url));
      setFormData(prev => ({ ...prev, images: prev.images.filter(img => img.url !== url) }));
    }
  };

  const seatCount = useMemo(() => {
    return formData.seatLayout.grid.flat().filter((c: any) => c?.type === 'seat').length;
  }, [formData.seatLayout.grid]);

  const canSave = useMemo(() => {
    return seatCount === formData.capacity && formData.name && formData.busTypeId;
  }, [seatCount, formData.capacity, formData.name, formData.busTypeId]);

  const handleEdit = (bus: Bus) => {
    setEditingBus(bus);
    setBusImages(bus.images || []);
    const layout = bus.seatLayout as any;
    setFormData({
      name: bus.name, capacity: bus.capacity, busTypeId: bus.busType?.id || "",
      facilityIds: bus.facilities?.map(f => f.id) || [],
      seatLayout: layout?.grid ? layout : { rows: 10, cols: 5, grid: generateEmptyGrid(10, 5) },
      images: bus.images || []
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setIsSubmitting(true);
    try {
      if (editingBus) {
        await busApi.update(editingBus.id, formData);
        await busApi.updateLayout(editingBus.id, formData.seatLayout);
      } else {
        await busApi.create(formData);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) { alert("Gagal menyimpan data."); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="p-10 flex gap-8 min-h-screen bg-[#F3F4F6] font-sans text-black">
      <div className="flex-1 space-y-6">
        <header className="flex justify-between items-end border-b-4 border-black pb-8 bg-white p-8 rounded-4xl shadow-sm">
          <div>
            <h2 className="text-4xl font-black uppercase italic tracking-tighter">Aset & Fasilitas</h2>
            <div className="flex gap-4 mt-6">
              <Link href="/admin-po/assets/terminals" className="px-4 py-1 border-2 border-zinc-200 rounded-full text-[10px] font-black text-zinc-400 uppercase hover:border-black hover:text-black transition-all">
                Terminals
              </Link>
              <span className="px-4 py-1 border-2 border-yellow-400 bg-yellow-400 rounded-full text-[10px] font-black uppercase cursor-default shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                Data Bus
              </span>
              <Link href="/admin-po/assets/facilities" className="px-4 py-1 border-2 border-zinc-200 rounded-full text-[10px] font-black text-zinc-400 uppercase hover:border-black hover:text-black transition-all">
                Fasilitas
              </Link>
            </div>
          </div>
          <button 
            onClick={() => { 
              setEditingBus(null); 
              setBusImages([]); 
              setFormData({
                name: "", capacity: 20, busTypeId: "", facilityIds: [],
                seatLayout: { rows: 10, cols: 5, grid: generateEmptyGrid(10, 5) },
                images: []
              });
              setIsModalOpen(true); 
            }}
            className="bg-black text-white px-8 py-4 rounded-2xl font-black uppercase italic flex items-center gap-2 hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:scale-95"
          >
            <Plus size={20} /> Registrasi Bus
          </button>
        </header>

        <div className="bg-white border-4 border-black rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-zinc-950 text-white uppercase text-[10px] font-black tracking-[0.2em]">
              <tr>
                <th className="p-6">Unit / Foto</th>
                <th className="p-6">Nama Armada</th>
                <th className="p-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-zinc-100">
              {loading ? (
                <tr><td colSpan={3} className="p-20 text-center font-black animate-pulse text-zinc-300 uppercase">SINKRONISASI DATA...</td></tr>
              ) : buses.map(bus => {
                const frontImg = bus.images?.find(img => img.type === 'front')?.url;
                return (
                  <tr key={bus.id} onClick={() => setActiveBus(bus)} className={`cursor-pointer transition-all ${activeBus?.id === bus.id ? 'bg-yellow-50' : 'hover:bg-zinc-50'}`}>
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-12 bg-zinc-100 border-2 border-black rounded-lg overflow-hidden shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          {frontImg ? <img src={frontImg} className="w-full h-full object-cover" alt="Bus" /> : <div className="w-full h-full flex items-center justify-center"><BusIcon size={16}/></div>}
                        </div>
                        <span className="font-black text-xs uppercase text-zinc-400">#{bus.id.split('-').pop()}</span>
                      </div>
                    </td>
                    <td className="p-6 font-black uppercase italic">{bus.name}</td>
                    <td className="p-6 text-right space-x-2">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(bus); }} className="p-2 border-2 border-black rounded-lg hover:bg-yellow-400 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"><Edit2 size={14}/></button>
                      <button onClick={async (e) => { e.stopPropagation(); if(confirm("Hapus?")) { await busApi.delete(bus.id); loadData(); if(activeBus?.id === bus.id) setActiveBus(null); } }} className="p-2 border-2 border-black rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"><Trash2 size={14}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SIDEBAR DETAIL */}
      {activeBus && (
        <div className="w-100 bg-white border-4 border-black rounded-4xl p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] sticky top-10 h-fit animate-in slide-in-from-right">
          <div className="flex justify-between items-start mb-8 text-black">
            <h3 className="text-2xl font-black uppercase italic">Detail Armada</h3>
            <button onClick={() => setActiveBus(null)} className="p-2 hover:bg-zinc-100 rounded-full transition-all"><X/></button>
          </div>
          <div className="space-y-6 text-black font-black uppercase italic">
            <div className="bg-yellow-400 border-4 border-black p-6 rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-[10px] underline mb-1">Nama Bus</p>
              <h4 className="text-2xl tracking-tighter">{activeBus.name}</h4>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-zinc-50 border-2 border-black rounded-2xl">
                <p className="text-[8px] text-zinc-400">Kelas</p>
                <p className="text-xs">{activeBus.busType?.name || '-'}</p>
              </div>
              <div className="p-4 bg-zinc-50 border-2 border-black rounded-2xl">
                <p className="text-[8px] text-zinc-400">Kapasitas</p>
                <p className="text-xs">{activeBus.capacity} Kursi</p>
              </div>
            </div>
            <button onClick={() => handleEdit(activeBus)} className="w-full bg-zinc-950 text-white py-4 rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-400 hover:text-black transition-all flex items-center justify-center gap-3">
              <LayoutGrid size={18}/> Buka Seat Editor
            </button>
          </div>
        </div>
      )}

      {/* MODAL EDITOR BUS */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-100 flex items-center justify-center p-6 overflow-y-auto">
          <div className="bg-white border-4 border-black rounded-4xl w-full max-w-7xl shadow-[30px_30px_0px_0px_rgba(0,0,0,0.5)] my-auto overflow-hidden animate-in zoom-in duration-300">
            <header className="bg-yellow-400 p-8 border-b-4 border-black flex justify-between items-center">
              <h3 className="text-3xl font-black uppercase italic tracking-tighter underline">Layout Master: {formData.name || 'Unit Baru'}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all border-2 border-white"><X/></button>
            </header>
            
            <form onSubmit={handleSubmit} className="p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-6">
                
                {/* BLOK 1: KONFIGURASI UNIT (Nama, Tipe, Kapasitas) */}
                <div className="bg-zinc-50 p-6 rounded-3xl border-4 border-black space-y-4">
                   <h4 className="font-black uppercase text-xs flex items-center gap-2 underline decoration-yellow-400"><Settings2 size={14}/> Konfigurasi Unit</h4>
                   <input required className="w-full p-4 border-2 border-black rounded-xl font-bold outline-none focus:bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nama Bus (Cth: Sinar Jaya 01)" />
                   
                   <div className="grid grid-cols-2 gap-4">
                      <select required className="w-full p-4 border-2 border-black rounded-xl font-bold bg-white outline-none cursor-pointer focus:border-yellow-400" value={formData.busTypeId} onChange={e => setFormData({...formData, busTypeId: e.target.value})}>
                        <option value="">Pilih Tipe</option>
                        {busTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                      
                      <div className="relative">
                        <input type="number" required min="1" className="w-full p-4 border-2 border-black rounded-xl font-bold outline-none focus:bg-white" value={formData.capacity} onChange={e => handleCapacityChange(parseInt(e.target.value) || 0)} />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-zinc-400 pointer-events-none">Kursi</span>
                      </div>
                   </div>
                </div>

                {/* ✅ BLOK 2: PEMILIHAN FASILITAS (FITUR BARU) */}
                <div className="bg-zinc-50 p-6 rounded-3xl border-4 border-black space-y-4 max-h-75 overflow-y-auto custom-scrollbar">
                   <h4 className="font-black uppercase text-xs flex items-center gap-2 underline decoration-yellow-400"><Star size={14}/> Fasilitas Armada</h4>
                   
                   {facilities.length === 0 ? (
                     <p className="text-[10px] font-bold text-zinc-400 italic">Belum ada fasilitas terdaftar.</p>
                   ) : (
                     <div className="flex flex-col gap-3 mt-2">
                       {facilities.map(facility => {
                         const isChecked = formData.facilityIds.includes(facility.id);
                         return (
                           <label key={facility.id} className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${isChecked ? 'bg-yellow-400 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]' : 'bg-white border-zinc-300 hover:border-black'}`}>
                             <input 
                               type="checkbox" 
                               className="w-4 h-4 accent-black cursor-pointer"
                               checked={isChecked}
                               onChange={(e) => {
                                 if (e.target.checked) {
                                   setFormData(prev => ({ ...prev, facilityIds: [...prev.facilityIds, facility.id] }));
                                 } else {
                                   setFormData(prev => ({ ...prev, facilityIds: prev.facilityIds.filter(id => id !== facility.id) }));
                                 }
                               }}
                             />
                             <span className={`text-xs font-bold uppercase ${isChecked ? 'text-black' : 'text-zinc-600'}`}>{facility.name}</span>
                           </label>
                         );
                       })}
                     </div>
                   )}
                </div>

                {/* BLOK 3: STATUS VALIDASI KURSI */}
                <div className={`p-6 rounded-3xl border-4 border-black transition-all ${seatCount === formData.capacity ? 'bg-green-400' : 'bg-red-500 text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'}`}>
                   <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {seatCount === formData.capacity ? <CheckCircle2 size={24}/> : <AlertTriangle size={24}/>}
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Status Denah</p>
                          <p className="text-lg font-black uppercase italic tracking-tighter leading-none">{seatCount} / {formData.capacity} Seat</p>
                        </div>
                      </div>
                   </div>
                </div>

              </div>

              <div className="lg:col-span-8 space-y-8">
                {/* FITUR BARU: CONTROL BARIS & KOLOM */}
                <div className="bg-white border-4 border-black p-6 rounded-3xl flex flex-wrap md:flex-nowrap items-center gap-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1">Jumlah Baris</label>
                    <input
                      type="number" min="1" max="25"
                      className="w-24 p-3 border-2 border-black rounded-xl font-black text-center text-lg outline-none focus:bg-yellow-50 transition-all"
                      value={formData.seatLayout.rows}
                      onChange={(e) => resizeGrid(parseInt(e.target.value) || 1, formData.seatLayout.cols)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-500 mb-1">Jumlah Kolom</label>
                    <input
                      type="number" min="1" max="10"
                      className="w-24 p-3 border-2 border-black rounded-xl font-black text-center text-lg outline-none focus:bg-yellow-50 transition-all"
                      value={formData.seatLayout.cols}
                      onChange={(e) => resizeGrid(formData.seatLayout.rows, parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="flex-1 bg-yellow-50 border-2 border-yellow-400 p-4 rounded-xl">
                    <p className="text-[10px] font-bold text-yellow-800 italic uppercase leading-tight">
                      * Mengubah ukuran grid secara otomatis mempertahankan posisi kursi yang sudah Anda atur sebelumnya.
                    </p>
                  </div>
                </div>

                {/* SEAT EDITOR */}
                <div className="bg-zinc-100 border-4 border-black rounded-4xl p-10 overflow-y-auto max-h-125 shadow-inner">
                  <SeatLayoutEditor layout={formData.seatLayout} onChange={(l: any) => setFormData({...formData, seatLayout: l})} />
                </div>
                
                <BusImageManager images={busImages} onAdd={handleAddImage} onRemove={handleRemoveImage} />
              </div>

              <div className="lg:col-span-12 flex justify-end gap-6 pt-6 border-t-4 border-zinc-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-4 font-black uppercase text-xs text-zinc-400">Batal</button>
                <button type="submit" disabled={!canSave || isSubmitting} className={`px-12 py-5 rounded-4xl font-black uppercase italic border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${canSave ? 'bg-yellow-400 hover:bg-yellow-500' : 'bg-zinc-200 text-zinc-400 opacity-50 cursor-not-allowed'}`}>
                   {isSubmitting ? <Loader2 className="animate-spin" /> : 'SIMPAN ARMADA'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}