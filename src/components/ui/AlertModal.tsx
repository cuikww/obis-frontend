// components/ui/AlertModal.tsx
"use client";
import React from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface AlertModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
}

export default function AlertModal({ isOpen, title, message, type = 'info', onClose }: AlertModalProps) {
  if (!isOpen) return null;

  const icons = {
    success: <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />,
    error: <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />,
    info: <Info size={48} className="text-blue-500 mx-auto mb-4" />
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-999 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border-4 border-black rounded-[30px] w-full max-w-sm p-8 text-center shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in-95 duration-200 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-black transition-colors">
          <X size={24} />
        </button>
        {icons[type]}
        <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">{title}</h3>
        <p className="font-bold text-sm text-zinc-600 mb-8">{message}</p>
        <button 
          onClick={onClose} 
          className="w-full bg-black text-white py-4 rounded-xl font-black uppercase italic hover:bg-yellow-400 hover:text-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-1 active:shadow-none"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}