"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { PoBus } from '@/features/admin-super/types';
import { Plus, Edit2, Trash2, Key, Loader2 } from 'lucide-react';
import AlertModal from '@/components/ui/AlertModal';

export default function POAccountsPage() {
  const [pos, setPos] = useState<PoBus[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  useEffect(() => { fetchPOs(); }, []);

  const fetchPOs = async () => {
    try {
      const data = await poApi.getAllPOs();
      setPos(data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Hapus mitra ${name}?`)) {
      try {
        await poApi.deletePO(id);
        setPos(pos.filter(p => p.id !== id));
        setAlertConfig({ isOpen: true, title: 'Berhasil', message: `Mitra ${name} dihapus.`, type: 'success' });
      } catch (err) {
        setAlertConfig({ isOpen: true, title: 'Gagal', message: 'Gagal menghapus data.', type: 'error' });
      }
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-10 px-2">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      {/* HEADER RESPONSIF */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-4 border-black pb-6 gap-4">
        <div>
          <h3 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter leading-tight">Mitra PO Bus</h3>
          <p className="text-zinc-600 font-bold text-[10px] md:text-xs uppercase tracking-widest mt-1">Terdaftar {pos.length} Operator</p>
        </div>
        <Link href="/admin-super/po-accounts/add" className="w-full md:w-auto bg-black text-white px-6 py-4 md:px-8 md:py-5 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 flex items-center justify-center gap-2">
          <Plus size={18} /> Registrasi Baru
        </Link>
      </div>

      {/* TABLE WRAPPER UNTUK HORIZONTAL SCROLL DI MOBILE */}
      <div className="bg-white rounded-2xl md:rounded-[40px] border-2 md:border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead className="bg-zinc-50 border-b-2 md:border-b-4 border-black">
              <tr>
                <th className="p-4 md:p-8 text-[9px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest">Informasi PO</th>
                <th className="p-4 md:p-8 text-[9px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest text-center">Akses Sistem</th>
                <th className="p-4 md:p-8 text-[9px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest">Kontak</th>
                <th className="p-4 md:p-8 text-[9px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 md:divide-y-4 divide-zinc-50">
              {loading ? (
                <tr><td colSpan={4} className="p-20 text-center font-black uppercase italic text-zinc-300 animate-pulse text-xs">Sinkronisasi Data...</td></tr>
              ) : pos.map((po) => (
                <tr key={po.id} className="hover:bg-yellow-50/30 transition-colors">
                  <td className="p-4 md:p-8">
                    <p className="font-black text-zinc-900 text-base md:text-xl italic uppercase leading-none truncate max-w-[200px]">{po.name}</p>
                    <p className="text-[9px] md:text-[10px] text-zinc-400 mt-2 font-bold uppercase truncate max-w-[250px]">{po.address}</p>
                  </td>
                  <td className="p-4 md:p-8 text-center">
                    <div className="inline-flex items-center gap-2 bg-zinc-900 text-yellow-400 px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl border-2 border-black font-black text-[9px] md:text-[10px] shadow-sm">
                      <Key size={10} /> {po.secretKey}
                    </div>
                  </td>
                  <td className="p-4 md:p-8">
                    <p className="font-black text-zinc-800 text-xs md:text-sm">{po.contactNumber}</p>
                    <p className="text-[9px] md:text-[10px] text-zinc-400 font-bold uppercase">WhatsApp</p>
                  </td>
                  <td className="p-4 md:p-8 text-right">
                    <div className="flex justify-end gap-3 md:gap-6">
                      <Link href={`/admin-super/po-accounts/edit/${po.id}`} className="text-[10px] md:text-[11px] font-black uppercase underline decoration-2 hover:text-blue-600 flex items-center gap-1 transition-colors">
                        <Edit2 size={12} /> Edit
                      </Link>
                      <button onClick={() => handleDelete(po.id, po.name)} className="text-[10px] md:text-[11px] font-black uppercase underline decoration-2 text-red-600 hover:text-red-800 flex items-center gap-1 transition-colors">
                        <Trash2 size={12} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}