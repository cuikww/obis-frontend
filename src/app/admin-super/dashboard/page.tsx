"use client";
import React from 'react';

export default function DashboardPage() {
  const stats = [
    { label: 'Total Pendapatan', value: 'Rp 12.4M', color: 'bg-zinc-900 text-white' },
    { label: 'Mitra PO Aktif', value: '18 PO', color: 'bg-white text-zinc-900' },
    { label: 'Tiket Terjual', value: '1,240', color: 'bg-white text-zinc-900' },
    { label: 'Keluhan Baru', value: '5 Laporan', color: 'bg-yellow-400 text-black' },
  ];

  return (
    <div className="space-y-10">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className={`p-8 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${stat.color}`}>
            <p className={`text-[11px] font-black uppercase tracking-widest mb-3 ${stat.color.includes('white') ? 'text-zinc-600' : 'text-zinc-400'}`}>
              {stat.label}
            </p>
            <h4 className="text-3xl font-black italic tracking-tighter">{stat.value}</h4>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* FIX: h-[400px] diubah menjadi h-100 sesuai saran linter */}
        <div className="lg:col-span-2 bg-white border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] h-100 flex items-center justify-center">
          <p className="font-black text-zinc-300 uppercase tracking-[0.5em] text-center">Analitik Penjualan LaloBus</p>
        </div>

        <div className="bg-white border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h3 className="font-black uppercase italic border-b-4 border-yellow-400 pb-2 mb-6">Log Aktivitas</h3>
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 items-start border-l-4 border-black pl-4">
                <div>
                  <p className="text-xs font-black uppercase italic">Pendaftaran PO Baru</p>
                  <p className="text-[11px] text-zinc-600 font-bold">PO Sinar Jaya telah diverifikasi oleh sistem.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}