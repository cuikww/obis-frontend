"use client";
import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { poApi } from '@/features/admin-po/services/poApi'; 
import { supabase } from '@/lib/supabase';
import { 
  Loader2, Upload, Camera, Building2, MapPin, 
  Phone, Mail, FileText, CheckCircle2 
} from 'lucide-react';
import { UpdatePORequest } from '@/features/admin-po/types';
import ImageCropperModal from '@/features/admin-po/components/ImageCropperModal';
import AlertModal from '@/components/ui/AlertModal';

// --- Helper Functions for Image Processing ---
const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getCroppedImg = async (imageSrc: string, pixelCrop: any): Promise<Blob | null> => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas is empty'));
        return;
      }
      resolve(blob);
    }, 'image/jpeg', 0.95);
  });
};

export default function ProfilePOPage() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // State untuk Alert Custom
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  // State untuk Cropper
  const [showCropper, setShowCropper] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);

  const [formData, setFormData] = useState<UpdatePORequest>({
    name: '',
    address: '',
    contactNumber: '',
    logoUrl: '',
    description: '',
    email: ''
  });

  const poBusId = user?.poBusId;

  useEffect(() => {
    if (poBusId) {
      fetchProfile();
    }
  }, [poBusId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await poApi.getProfile(poBusId!);
      setFormData({
        name: data.name || '',
        address: data.address || '',
        contactNumber: data.contactNumber || '',
        logoUrl: data.logoUrl || '',
        description: data.description || '',
        email: data.email || user?.email || '' 
      });
    } catch (error) {
      console.error("Gagal memuat profil PO:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setAlertConfig({
        isOpen: true,
        title: 'Batas Ukuran File',
        message: 'Ukuran file maksimal yang diperbolehkan adalah 2MB.',
        type: 'error'
      });
      return;
    }

    setOriginalFile(file);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setShowCropper(true);
    };
    e.target.value = ''; 
  };

  const handleCropComplete = async (croppedAreaPixels: any) => {
    if (!imageToCrop || !originalFile) return;

    setShowCropper(false);
    setUploadingLogo(true);
    
    try {
      const croppedBlob = await getCroppedImg(imageToCrop, croppedAreaPixels);
      if (!croppedBlob) throw new Error("Gagal memproses potongan gambar.");

      const cleanFileName = originalFile.name.replace(/\s+/g, '-').toLowerCase();
      const fileName = `po-logo-${Date.now()}-${cleanFileName}`;
      const croppedFile = new File([croppedBlob], fileName, { type: 'image/jpeg' });

      const { error: uploadError } = await supabase.storage
        .from('po-logos')
        .upload(fileName, croppedFile);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('po-logos').getPublicUrl(fileName);
      setFormData(prev => ({ ...prev, logoUrl: data.publicUrl }));
      
    } catch (err: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Kegagalan Unggah',
        message: 'Terjadi kesalahan saat mengunggah logo: ' + err.message,
        type: 'error'
      });
    } finally {
      setUploadingLogo(false);
      setImageToCrop(null);
      setOriginalFile(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poBusId) return;

    setSaving(true);
    try {
      await poApi.updateProfile(poBusId, formData);
      setAlertConfig({
        isOpen: true,
        title: 'Pembaruan Berhasil',
        message: 'Profil Perusahaan Otobus Anda telah berhasil diperbarui.',
        type: 'success'
      });
    } catch (error: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Pembaruan Gagal',
        message: error.response?.data?.message || 'Gagal menyimpan perubahan profil.',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-black uppercase tracking-widest text-zinc-400 animate-pulse">
        <Loader2 className="animate-spin mr-3 text-black" size={32} /> Memuat Profil PO...
      </div>
    );
  }

  return (
    <div className="p-10 space-y-10 font-sans bg-white min-h-screen text-black">
      <AlertModal 
        {...alertConfig} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />

      {/* HEADER KONSISTEN DENGAN HALAMAN ASET */}
      <header className="border-b-4 border-black pb-8 bg-white p-8 rounded-4xl shadow-sm">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Pengaturan PO</h2>
        <p className="text-xs font-bold text-zinc-500 mt-2 uppercase tracking-widest">Kelola identitas publik dan kontak resmi perusahaan</p>
      </header>

      {/* MAIN CONTENT GRID */}
      <div className="flex flex-col lg:flex-row gap-10 items-start">
        
        {/* SIDEBAR KIRI: UPLOAD LOGO */}
        <div className="w-full lg:w-72 bg-white border-4 border-black rounded-4xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center text-center shrink-0">
          <div className="relative group cursor-pointer mb-6">
            <div className="w-40 h-40 rounded-full border-4 border-black overflow-hidden bg-zinc-100 flex items-center justify-center shadow-inner relative">
              {formData.logoUrl ? (
                <img src={formData.logoUrl} alt="Logo PO" className="w-full h-full object-cover" />
              ) : (
                <span className="font-black text-xl text-zinc-400 uppercase italic">LOGO PO</span>
              )}
              
              <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer">
                {uploadingLogo ? (
                  <Loader2 className="animate-spin mb-2" size={24} />
                ) : (
                  <>
                    <Camera size={24} className="mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Ganti Logo</span>
                  </>
                )}
                <input type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleFileSelect} disabled={uploadingLogo} />
              </label>
            </div>
          </div>

          <label className="w-full bg-black text-white px-4 py-3 rounded-xl font-black text-xs uppercase cursor-pointer hover:bg-yellow-400 hover:text-black transition-colors border-2 border-black flex justify-center items-center gap-2">
             {uploadingLogo ? <Loader2 className="animate-spin size-4" /> : <Upload size={16} />}
             Ubah Logo
             <input type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleFileSelect} disabled={uploadingLogo} />
          </label>
          <p className="text-[10px] font-bold text-zinc-400 mt-3 uppercase tracking-widest italic">JPG atau PNG Maksimal 2MB</p>
        </div>

        {/* KONTEN KANAN: FORM INFORMASI UMUM */}
        <div className="flex-1 w-full flex flex-col gap-8">
          
          <form onSubmit={handleSaveProfile} className="bg-white border-4 border-black rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            <div className="bg-yellow-400 p-6 border-b-4 border-black">
              <h3 className="font-black uppercase italic text-xl flex items-center gap-2">
                <Building2 size={20} /> Informasi Umum
              </h3>
            </div>
            
            <div className="p-8 space-y-6">
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Nama Perusahaan</label>
                <input 
                  type="text" required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-4 border-2 border-black rounded-xl font-bold text-black outline-none focus:bg-yellow-50 transition-colors"
                  placeholder="Contoh: PO Sinar Jaya"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 flex items-center gap-1.5"><FileText size={12}/> Deskripsi Singkat</label>
                <textarea 
                  required rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-4 border-2 border-black rounded-xl font-bold text-black outline-none focus:bg-yellow-50 transition-colors resize-none"
                  placeholder="Jelaskan secara singkat mengenai layanan PO Anda..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 flex items-center gap-1.5"><Phone size={12}/> Telepon Kantor</label>
                  <input 
                    type="text" required
                    value={formData.contactNumber}
                    onChange={(e) => setFormData({...formData, contactNumber: e.target.value})}
                    className="w-full p-4 border-2 border-black rounded-xl font-bold text-black outline-none focus:bg-yellow-50 transition-colors"
                    placeholder="081234567890"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 flex items-center gap-1.5"><Mail size={12}/> Email Resmi</label>
                  <input 
                    type="email" required
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full p-4 border-2 border-black rounded-xl font-bold text-black outline-none focus:bg-yellow-50 transition-colors"
                    placeholder="admin@po-anda.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1 flex items-center gap-1.5"><MapPin size={12}/> Alamat Kantor Pusat</label>
                <textarea 
                  required rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full p-4 border-2 border-black rounded-xl font-bold text-black outline-none focus:bg-yellow-50 transition-colors resize-none"
                  placeholder="Alamat lengkap garasi atau kantor pusat..."
                />
              </div>

            </div>

            <div className="p-6 bg-zinc-50 border-t-4 border-black flex justify-end gap-4">
              <button type="button" onClick={fetchProfile} className="px-8 py-3 font-black uppercase text-xs text-zinc-400 hover:text-black transition-colors">
                Batal
              </button>
              <button 
                type="submit" 
                disabled={saving}
                className="bg-black text-white px-10 py-4 rounded-2xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(250,204,21,1)] hover:bg-yellow-400 hover:text-black transition-all flex items-center gap-2 active:translate-y-1 active:shadow-none"
              >
                {saving ? <Loader2 className="animate-spin size-4" /> : <CheckCircle2 size={16} />}
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* MODAL CROPPER */}
      {showCropper && imageToCrop && (
        <ImageCropperModal
          image={imageToCrop}
          variant="round" 
          onCropComplete={handleCropComplete}
          onClose={() => {
            setShowCropper(false);
            setImageToCrop(null);
            setOriginalFile(null);
          }}
        />
      )}
      
    </div>
  );
}