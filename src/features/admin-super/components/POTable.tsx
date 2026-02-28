import React from 'react';
import { PoBus } from '../types'; // Diubah dari POBus ke PoBus

interface Props {
  data: PoBus[]; // Diubah ke PoBus
  onAction: (id: string) => void;
}

export const POTable = ({ data, onAction }: Props) => {
  return (
    <div className="bg-white rounded-3xl border-4 border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <table className="w-full text-left">
        <thead className="bg-zinc-50 border-b-4 border-black">
          <tr>
            <th className="p-6 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Nama Perusahaan</th>
            <th className="p-6 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Kontak Admin</th>
            <th className="p-6 text-[10px] font-black text-zinc-400 uppercase tracking-widest text-right">Opsi</th>
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-zinc-100">
          {data.length === 0 ? (
            <tr>
              <td colSpan={3} className="p-10 text-center font-bold text-gray-400 uppercase italic">Belum ada mitra terdaftar</td>
            </tr>
          ) : (
            data.map((po) => (
              <tr key={po.id} className="hover:bg-yellow-50 transition-all">
                <td className="p-6">
                  <p className="font-black text-zinc-800 italic uppercase leading-none">{po.name}</p>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase mt-1">{po.address}</p>
                </td>
<td className="p-6">
  {/* Menggunakan contactNumber sesuai JSON backend */}
  <p className="font-bold text-zinc-800 text-sm">
    {po.contactNumber || '-'} 
  </p>
  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">
    WhatsApp / Telp
  </p>
</td>
                <td className="p-6 text-right">
                  <button 
                    onClick={() => onAction(po.id)}
                    className="bg-black text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase hover:bg-yellow-400 hover:text-black transition-all"
                  >
                    Kelola
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};