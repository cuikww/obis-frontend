import React from 'react';

export const AuthLayout = ({ children, title, subtitle }: any) => {
  return (
    <div className="flex min-h-screen bg-white font-sans overflow-x-hidden text-black">
      {/* Sisi Visual (Kuning Ikonik LaloBus) */}
      <div className="hidden lg:flex lg:w-1/2 bg-yellow-400 flex-col justify-center p-20 border-r-4 border-black relative">
        <h1 className="text-7xl font-black italic mb-4 tracking-tighter uppercase leading-none">
          Lalo<span className="text-white drop-shadow-[4px_4px_0px_rgba(0,0,0,1)]">Bus</span>
        </h1>
        <p className="text-2xl font-black leading-tight mb-12 max-w-md uppercase italic tracking-tight">
          {subtitle}
        </p>
        <div className="w-full aspect-video bg-white/30 rounded-3xl border-4 border-dashed border-black/20 flex items-center justify-center shadow-inner">
           <span className="font-black opacity-20 italic text-4xl uppercase tracking-widest -rotate-6">Bus Illustration</span>
        </div>
        
        {/* Dekorasi Tambahan agar tidak sepi */}
        <div className="absolute bottom-10 left-20 opacity-20 font-black text-8xl pointer-events-none select-none uppercase italic">NTB</div>
      </div>

      {/* Sisi Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-black mb-3 uppercase tracking-tighter italic border-l-8 border-yellow-400 pl-4">
              {title}
            </h2>
            <p className="text-gray-500 font-bold ml-6">Lengkapi data untuk perjalananmu.</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};