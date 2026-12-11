"use client";
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Camera, Trash2, Loader2, Image as ImageIcon } from 'lucide-react';
import ImageCropperModal from './ImageCropperModal';
import { notify } from '@/lib/notify';

// Helper untuk memproses hasil crop menjadi file
const getCroppedImg = (imageSrc: string, pixelCrop: any): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  const image = new Image();
  image.src = imageSrc;
  return new Promise((resolve) => {
    image.onload = () => {
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(
        image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
        0, 0, pixelCrop.width, pixelCrop.height
      );
      canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.8);
    };
  });
};

export default function BusImageManager({ images, onAdd, onRemove }: any) {
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [tempImage, setTempImage] = useState<string | null>(null);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingType(type);
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => setTempImage(reader.result as string);
    }
  };

  const handleCropSave = async (pixelCrop: any) => {
    if (!tempImage || !uploadingType) return;
    
    try {
      const croppedBlob = await getCroppedImg(tempImage, pixelCrop);
      const fileName = `${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('bus-images')
        .upload(fileName, croppedBlob);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('bus-images').getPublicUrl(fileName);
      await onAdd({ url: data.publicUrl, type: uploadingType });
    } catch (err) {
      notify("Gagal unggah gambar.", 'error');
    } finally {
      setTempImage(null);
      setUploadingType(null);
    }
  };

  return (
    <div className="space-y-6 bg-zinc-50 p-8 rounded-4xl border-4 border-black">
      {tempImage && (
        <ImageCropperModal 
          image={tempImage} 
          onCropComplete={handleCropSave} 
          onClose={() => { setTempImage(null); setUploadingType(null); }} 
        />
      )}

      <h4 className="font-black uppercase italic text-sm flex items-center gap-2 underline decoration-yellow-400 decoration-4">
        <Camera size={20} /> Galeri Foto Armada (Dimesi 16:9)
      </h4>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {['front', 'exterior', 'interior', 'side'].map((type) => {
          const img = images.find((i: any) => i.type === type);
          const isUploading = uploadingType === type && !!tempImage;

          return (
            <div key={type} className="relative aspect-video bg-white border-4 border-black rounded-3xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] group">
              {img ? (
                <>
                  <img src={img.url} alt={type} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button type="button" onClick={() => onRemove(img.id || '', img.url)} className="p-3 bg-red-500 text-white rounded-2xl border-2 border-black active:translate-y-1 transition-all"><Trash2 size={20}/></button>
                  </div>
                </>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center h-full gap-2 p-4 hover:bg-yellow-50 transition-colors">
                   {isUploading ? <Loader2 className="animate-spin text-yellow-500" /> : <ImageIcon className="text-zinc-300" />}
                   <span className="text-[10px] font-black uppercase">{type}</span>
                   <input type="file" className="hidden" accept="image/*" onChange={(e) => handleSelectFile(e, type)} />
                </label>
              )}
              <div className="absolute top-2 left-2 px-3 py-1 bg-yellow-400 border-2 border-black text-[8px] font-black uppercase rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">{type}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}