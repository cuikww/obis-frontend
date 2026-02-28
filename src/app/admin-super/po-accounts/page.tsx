"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { poApi } from '@/features/admin-super/services/poApi';
import { PoBus } from '@/features/admin-super/types';

export default function POAccountsPage() {
  const [pos, setPos] = useState<PoBus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPOs();
  }, []);

  const fetchPOs = async () => {
    try {
      const data = await poApi.getAllPOs();
      setPos(data);
    } catch (err) {
      console.error("Gagal mengambil data PO", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus mitra ${name}?`)) {
      try {
        await poApi.deletePO(id);
        setPos(pos.filter(p => p.id !== id));
      } catch (err) {
        alert("Gagal menghapus mitra.");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-3xl font-black uppercase italic tracking-tighter">Mitra PO Bus</h3>
          <p className="text-zinc-600 font-bold text-sm uppercase">Total {pos.length} operator terdaftar.</p>
        </div>
        <Link 
          href="/admin-super/po-accounts/add"
          className="bg-black text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] active:scale-95"
        >
          + Registrasi Mitra
        </Link>
      </div>

      <div className="bg-white rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-zinc-100 border-b-4 border-black">
            <tr>
              <th className="p-6 text-[11px] font-black text-zinc-600 uppercase tracking-widest">Informasi PO</th>
              <th className="p-6 text-[11px] font-black text-zinc-600 uppercase tracking-widest text-center">Secret Key</th>
              <th className="p-6 text-[11px] font-black text-zinc-600 uppercase tracking-widest">Kontak</th>
              <th className="p-6 text-[11px] font-black text-zinc-600 uppercase tracking-widest text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-zinc-100">
            {loading ? (
              <tr><td colSpan={4} className="p-20 text-center font-black uppercase italic animate-pulse text-zinc-400">Memuat data LaloBus...</td></tr>
            ) : pos.map((po) => (
              <tr key={po.id} className="hover:bg-yellow-50/50 transition-colors">
                <td className="p-6">
                  <p className="font-black text-zinc-900 text-lg italic uppercase leading-none">{po.name}</p>
                  <p className="text-[10px] text-zinc-500 mt-2 font-bold uppercase tracking-tight">{po.address}</p>
                </td>
                <td className="p-6 text-center">
                  <code className="bg-zinc-900 text-yellow-400 px-3 py-2 rounded-lg text-[10px] font-black border-2 border-black">
                    {po.secretKey}
                  </code>
                </td>
                <td className="p-6">
                  <p className="font-black text-zinc-800 text-sm">{po.contactNumber}</p>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase">WhatsApp/Phone</p>
                </td>
                <td className="p-6 text-right space-x-6">
                  <Link 
                    href={`/admin-super/po-accounts/edit/${po.id}`}
                    className="text-[11px] font-black uppercase underline decoration-2 hover:text-yellow-600"
                  >
                    Edit
                  </Link>
                  <button 
                    onClick={() => handleDelete(po.id, po.name)}
                    className="text-[11px] font-black uppercase underline decoration-2 text-red-600 hover:text-red-800"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}