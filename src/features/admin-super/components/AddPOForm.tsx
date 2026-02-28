import React, { useState } from 'react';

export const AddPOForm = ({ onSubmit, isLoading }: any) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-[10px] font-black uppercase mb-2 underline decoration-yellow-400 decoration-2 tracking-widest text-zinc-400">Nama Perusahaan (PO)</label>
          <input 
            type="text" required 
            className="w-full px-5 py-4 bg-zinc-50 border-2 border-zinc-100 rounded-2xl font-bold outline-none focus:border-black transition-all"
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase mb-2 underline decoration-yellow-400 decoration-2 tracking-widest text-zinc-400">Email Resmi Mitra</label>
          <input 
            type="email" required 
            className="w-full px-5 py-4 bg-zinc-50 border-2 border-zinc-100 rounded-2xl font-bold outline-none focus:border-black transition-all"
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase mb-2 underline decoration-yellow-400 decoration-2 tracking-widest text-zinc-400">No. Telepon Kantor</label>
          <input 
            type="text" required 
            className="w-full px-5 py-4 bg-zinc-50 border-2 border-zinc-100 rounded-2xl font-bold outline-none focus:border-black transition-all"
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
          />
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full bg-zinc-950 text-white font-black py-5 rounded-2xl hover:bg-yellow-400 hover:text-black transition-all uppercase tracking-[0.2em] shadow-xl disabled:opacity-50"
      >
        {isLoading ? 'Memproses...' : 'Kirim Undangan Aktivasi'}
      </button>
    </form>
  );
};