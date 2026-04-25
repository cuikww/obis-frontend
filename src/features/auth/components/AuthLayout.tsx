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

        {/* Container Ilustrasi Bus */}
        <div className="w-full bg-white aspect-video rounded-2xl border-4 border-black flex items-center justify-center shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden p-8 relative">
           {/* Mengakses file dari folder public */}
           <img 
            src="/bus-side-view.svg" 
            alt="LaloBus Illustration" 
            className="w-full h-full object-contain"
           />
           
           {/* Aksen Aspal/Garis Bawah agar bus tidak terlihat melayang */}
           <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-black/10 rounded-full"></div>
        </div>
        
        {/* Dekorasi NTB */}
        <div className="absolute bottom-10 left-20 opacity-20 font-black text-8xl pointer-events-none select-none uppercase italic">
          NTB
        </div>
      </div>

      {/* Sisi Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-4xl font-black text-black mb-3 uppercase tracking-tighter italic border-l-8 border-yellow-400 pl-4">
              {title}
            </h2>
            <p className="text-gray-500 font-bold ml-6">
              Lengkapi data untuk perjalananmu.
            </p>
          </div>
          
          {/* Form Children */}
          {children}
        </div>
      </div>
    </div>
  );
};