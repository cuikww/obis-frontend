"use client";
import React from 'react';
import { TrendingUp, Ticket, Bus, Calendar } from 'lucide-react';

export default function PODashboard() {
  const stats = [
    { title: "Pendapatan (Bulan Ini)", value: "Rp 450.2jt", detail: "↗ 12% dari bulan lalu", color: "bg-black text-white", trend: "text-green-400" },
    { title: "Tiket Terjual", value: "1,240", detail: "App: 800 | Offline: 440", color: "bg-white text-black", trend: "text-gray-500" },
    { title: "Trip Aktif Hari Ini", value: "12 Trip", detail: "2 Sedang Berjalan", color: "bg-white text-black", trend: "text-yellow-600" },
  ];

  return (
    <div className="p-10 space-y-10">
      {/* Top Header */}
      <div className="flex justify-between items-end border-b-4 border-black pb-8">
        <div>
          <h2 className="text-5xl font-black uppercase italic tracking-tighter">Ringkasan Bisnis</h2>
          <p className="font-bold text-gray-500 mt-2 uppercase flex items-center gap-2">
            <Calendar size={16} /> Senin, 20 Oktober 2023
          </p>
        </div>
        <div className="text-right flex items-center gap-4 bg-gray-100 p-4 border-2 border-black rounded-2xl">
          <div>
            <p className="font-black uppercase text-sm">Admin Pusat</p>
            <p className="text-xs font-bold text-gray-500 italic">admin@haryanto.co.id</p>
          </div>
          <div className="w-12 h-12 bg-yellow-400 border-2 border-black rounded-full flex items-center justify-center font-black text-xl">H</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className={`p-8 border-4 border-black rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${stat.color}`}>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-70 underline decoration-2">{stat.title}</p>
            <h3 className="text-4xl font-black mb-2">{stat.value}</h3>
            <p className={`text-xs font-bold uppercase ${stat.trend}`}>{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Placeholder */}
        <div className="lg:col-span-2 border-4 border-black rounded-3xl p-8 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-xl font-black uppercase italic flex items-center gap-2">
              <TrendingUp /> Tren Penjualan
            </h4>
            <select className="bg-gray-100 border-2 border-black p-2 font-bold rounded-lg text-xs uppercase">
              <option>7 Hari Terakhir</option>
            </select>
          </div>
          <div className="w-full h-64 bg-gray-50 border-4 border-dashed border-gray-200 rounded-2xl flex items-center justify-center">
             <span className="font-black text-gray-300 uppercase italic tracking-widest text-2xl">[ Grafik Penjualan ]</span>
          </div>
        </div>

        {/* Departure List (Screen 1 Sidebar) */}
        <div className="border-4 border-black rounded-3xl p-8 bg-yellow-50 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h4 className="text-xl font-black uppercase italic mb-6">Keberangkatan Segera</h4>
          <div className="space-y-4">
            {[1, 2].map((item) => (
              <div key={item} className="bg-white border-2 border-black p-4 rounded-2xl hover:translate-x-1 transition-transform cursor-pointer">
                <div className="flex justify-between mb-2">
                  <span className="font-black text-sm">14:00 WIB</span>
                  <span className="bg-green-400 text-[10px] font-black px-2 py-0.5 border border-black rounded uppercase">Ready</span>
                </div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter italic">Mandalika → Bima</p>
                <p className="font-black text-xs mt-1 uppercase">Bus A (28/32 Seat)</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}