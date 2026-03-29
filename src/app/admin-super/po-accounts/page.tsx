"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { PoBus } from '@/features/admin-super/types';
import { Plus, Edit2, Trash2, Key } from 'lucide-react';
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
    if (confirm(`Apakah Anda yakin ingin menghapus mitra ${name}? Seluruh data terkait akan terhapus.`)) {
      try {
        await poApi.deletePO(id);
        setPos(pos.filter(p => p.id !== id));
        setAlertConfig({ isOpen: true, title: 'Penghapusan Berhasil', message: `Mitra ${name} telah dihapus dari sistem.`, type: 'success' });
      } catch (err) {
        setAlertConfig({ isOpen: true, title: 'Gagal Menghapus', message: 'Mitra tidak dapat dihapus karena masih memiliki ketergantungan data.', type: 'error' });
      }
    }
  };

  return (
    <div className="space-y-8">
      <AlertModal {...alertConfig} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} />
      
      <div className="flex justify-between items-end border-b-4 border-black pb-6">
        <div>
          <h3 className="text-4xl font-black uppercase italic tracking-tighter">Mitra PO Bus</h3>
          <p className="text-zinc-600 font-bold text-xs uppercase tracking-widest mt-2">Terdaftar {pos.length} Operator Transportasi</p>
        </div>
        <Link href="/admin-super/po-accounts/add" className="bg-black text-white px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 flex items-center gap-2">
          <Plus size={18} /> Registrasi Mitra
        </Link>
      </div>

      <div className="bg-white rounded-[40px] border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-100 border-b-4 border-black">
            <tr>
              <th className="p-8 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Informasi Perusahaan</th>
              <th className="p-8 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] text-center">Akses Sistem</th>
              <th className="p-8 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Kontak</th>
              <th className="p-8 text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] text-right">Manajemen</th>
            </tr>
          </thead>
          <tbody className="divide-y-4 divide-zinc-50">
            {loading ? (
              <tr><td colSpan={4} className="p-20 text-center font-black uppercase italic text-zinc-300 animate-pulse">Sinkronisasi Data Mitra...</td></tr>
            ) : pos.map((po) => (
              <tr key={po.id} className="hover:bg-yellow-50/30 transition-colors">
                <td className="p-8">
                  <p className="font-black text-zinc-900 text-xl italic uppercase leading-none">{po.name}</p>
                  <p className="text-[10px] text-zinc-400 mt-2 font-bold uppercase tracking-tight">{po.address}</p>
                </td>
                <td className="p-8 text-center">
                  <div className="inline-flex items-center gap-2 bg-zinc-900 text-yellow-400 px-4 py-2 rounded-xl border-2 border-black font-black text-[10px] shadow-md">
                    <Key size={12} /> {po.secretKey}
                  </div>
                </td>
                <td className="p-8">
                  <p className="font-black text-zinc-800 text-sm">{po.contactNumber}</p>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase">WhatsApp/Office</p>
                </td>
                <td className="p-8 text-right">
                  <div className="flex justify-end gap-6">
                    <Link href={`/admin-super/po-accounts/edit/${po.id}`} className="text-[11px] font-black uppercase underline decoration-2 hover:text-blue-600 flex items-center gap-1">
                      <Edit2 size={12} /> Edit
                    </Link>
                    <button onClick={() => handleDelete(po.id, po.name)} className="text-[11px] font-black uppercase underline decoration-2 text-red-600 hover:text-red-800 flex items-center gap-1">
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
  );
}