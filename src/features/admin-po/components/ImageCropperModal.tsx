// src/features/admin-po/components/ImageCropperModal.tsx
"use client";
import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { X, ZoomIn, Scissors } from 'lucide-react';

export default function ImageCropperModal({ image, onCropComplete, onClose }: any) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropChange = (crop: any) => setCrop(crop);
  const onZoomChange = (zoom: any) => setZoom(zoom);

  const onCropCompleteInternal = useCallback((_: any, pixels: any) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleDone = async () => {
    onCropComplete(croppedAreaPixels);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-200 flex flex-col items-center justify-center p-6">
      <div className="bg-white border-4 border-black rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[20px_20px_0px_0px_rgba(0,0,0,0.3)]">
        <header className="bg-yellow-400 p-6 border-b-4 border-black flex justify-between items-center">
          <h3 className="font-black uppercase italic flex items-center gap-2"><Scissors size={20}/> Sesuaikan Gambar</h3>
          {/* FIX: Tambahkan type="button" di sini juga untuk berjaga-jaga */}
          <button type="button" onClick={onClose} className="bg-black text-white p-2 rounded-full hover:rotate-90 transition-all"><X size={20}/></button>
        </header>

        <div className="relative h-100 bg-zinc-200">
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={16 / 9}
            onCropChange={onCropChange}
            onCropComplete={onCropCompleteInternal}
            onZoomChange={onZoomChange}
          />
        </div>

        <div className="p-8 space-y-6">
          <div className="flex items-center gap-4">
            <ZoomIn size={20} className="text-zinc-400" />
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-black border border-black"
            />
          </div>
          
          {/* FIX UTAMA: Tambahkan type="button" agar tidak mensubmit form utama */}
          <button 
            type="button" 
            onClick={handleDone}
            className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
          >
            Potong & Simpan Gambar
          </button>
        </div>
      </div>
    </div>
  );
}