"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { complaintApi } from '@/features/admin-super/services/complaintApi';
import { AdminComplaint } from '@/features/admin-super/types';
import { 
  Loader2, Search, Filter, MessageSquareWarning, Inbox, 
  CheckCircle2, Clock, Send, AlertCircle 
} from 'lucide-react';
import { formatDistanceToNow, isToday } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import AlertModal from '@/components/ui/AlertModal';

export default function SuperAdminComplaintsPage() {
  const [complaints, setComplaints] = useState<AdminComplaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Layout State
  const [selectedComplaint, setSelectedComplaint] = useState<AdminComplaint | null>(null);
  const [resolveForm, setResolveForm] = useState({ status: 'PENDING', adminResponse: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Alert State
  const [alertConfig, setAlertConfig] = useState({ 
    isOpen: false, title: '', message: '', type: 'info' as 'info'|'success'|'error' 
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    if (selectedComplaint) {
      setResolveForm({
        status: selectedComplaint.status,
        adminResponse: selectedComplaint.adminResponse || ''
      });
    }
  }, [selectedComplaint]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const data = await complaintApi.getAll();
      setComplaints(data);
      if (data.length > 0 && !selectedComplaint) {
        setSelectedComplaint(data[0]);
      }
    } catch (error) {
      console.error('Gagal mengambil keluhan:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    return complaints.filter(c => 
      c.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.user?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [complaints, searchQuery]);

  const stats = useMemo(() => {
    const pending = complaints.filter(c => c.status === 'PENDING').length;
    const processing = complaints.filter(c => c.status === 'IN_PROGRESS').length;
    const resolvedToday = complaints.filter(c => c.status === 'RESOLVED' && isToday(new Date(c.updatedAt))).length;
    return { pending, processing, resolvedToday };
  }, [complaints]);

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setIsSubmitting(true);
    try {
      await complaintApi.resolve(selectedComplaint.id, resolveForm);
      
      setAlertConfig({
        isOpen: true,
        title: 'Tanggapan Terkirim',
        message: 'Tanggapan resmi berhasil disimpan dan status laporan diperbarui.',
        type: 'success'
      });
      
      setComplaints(prev => prev.map(c => 
        c.id === selectedComplaint.id 
          ? { ...c, status: resolveForm.status as any, adminResponse: resolveForm.adminResponse, updatedAt: new Date().toISOString() } 
          : c
      ));
      
      setSelectedComplaint(prev => prev ? { ...prev, status: resolveForm.status as any, adminResponse: resolveForm.adminResponse } : null);

    } catch (error: any) {
      setAlertConfig({
        isOpen: true,
        title: 'Gagal Memproses',
        message: error.response?.data?.message || 'Gagal menyimpan tanggapan admin.',
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center animate-pulse text-zinc-400 font-black uppercase tracking-widest">
        <Loader2 className="animate-spin mb-4" size={40} /> Memuat Pusat Bantuan...
      </div>
    );
  }

  return (
    <div className="font-sans text-black space-y-8 animate-in fade-in duration-500 min-h-[calc(100vh-5rem)] flex flex-col">
      <AlertModal 
        {...alertConfig} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />
      
      <header className="border-b-4 border-black pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black uppercase italic tracking-tighter">Pusat Bantuan & Keluhan</h1>
          <p className="text-zinc-500 font-bold text-sm mt-2 uppercase tracking-widest">Manajemen Laporan Pengguna</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input 
            type="text" placeholder="Cari pelapor atau subjek..."
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-black rounded-xl font-bold outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-yellow-50 transition-all text-sm"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-black text-white rounded-3xl border-4 border-black flex justify-between items-center shadow-[6px_6px_0px_0px_rgba(250,204,21,1)]">
            <div className="font-black uppercase tracking-widest text-xs">Perlu Tindakan</div>
            <div className="text-4xl font-black italic">{stats.pending}</div>
        </div>
        <div className="p-6 bg-white rounded-3xl border-4 border-black flex justify-between items-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="font-black uppercase tracking-widest text-xs text-zinc-500">Sedang Diproses</div>
            <div className="text-4xl font-black italic">{stats.processing}</div>
        </div>
        <div className="p-6 bg-white rounded-3xl border-4 border-black flex justify-between items-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="font-black uppercase tracking-widest text-xs text-zinc-500">Selesai Hari Ini</div>
            <div className="text-4xl font-black italic">{stats.resolvedToday}</div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 flex-1 h-150">
        
        <div className="w-full lg:w-96 bg-zinc-100 border-4 border-black rounded-4xl p-4 flex flex-col gap-4 overflow-hidden shadow-inner shrink-0">
          <div className="px-2 pt-2 pb-4 border-b-4 border-zinc-200 font-black uppercase text-xs tracking-widest text-zinc-400">
            Daftar Antrean ({filteredData.length})
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
            {filteredData.length > 0 ? filteredData.map(complaint => {
              const isSelected = selectedComplaint?.id === complaint.id;
              let statusStyle = "bg-red-500 text-white";
              if (complaint.status === 'IN_PROGRESS') statusStyle = "bg-blue-400 text-white";
              if (complaint.status === 'RESOLVED') statusStyle = "bg-green-400 text-black";

              return (
                <button 
                  key={complaint.id}
                  onClick={() => setSelectedComplaint(complaint)}
                  className={`w-full text-left p-4 rounded-2xl border-4 transition-all relative overflow-hidden group ${
                    isSelected 
                      ? 'bg-yellow-400 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-1' 
                      : 'bg-white border-transparent hover:border-black hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
                  }`}
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-2 ${statusStyle}`}></div>
                  
                  <div className="pl-2 flex justify-between items-start mb-2">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${statusStyle}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-black' : 'text-zinc-400'}`}>
                      {formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true, locale: localeID })}
                    </span>
                  </div>
                  
                  <h4 className="pl-2 pr-2 font-black text-sm uppercase leading-normal truncate mb-1">{complaint.subject}</h4>
                  <p className={`pl-2 text-xs font-bold truncate ${isSelected ? 'text-black/70' : 'text-zinc-500'}`}>
                    Oleh: {complaint.user?.name || complaint.user?.email.split('@')[0]}
                  </p>
                </button>
              );
            }) : (
              <div className="text-center py-10 font-bold text-zinc-400 text-sm uppercase italic">Tidak ada keluhan ditemukan.</div>
            )}
          </div>
        </div>

        <div className="flex-1 bg-white border-4 border-black rounded-4xl shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col overflow-hidden">
          {selectedComplaint ? (
            <>
              <div className="p-6 md:p-8 bg-zinc-50 border-b-4 border-black flex flex-col md:flex-row justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <h2 className="text-2xl font-black uppercase italic tracking-tighter line-clamp-3 leading-tight pb-1 pr-2">
                      {selectedComplaint.subject}
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-bold text-zinc-600 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><MessageSquareWarning size={14} className="text-zinc-400"/> {selectedComplaint.user?.name} ({selectedComplaint.user?.email})</span>
                    <span className="flex items-center gap-1.5"><Clock size={14} className="text-zinc-400"/> {new Date(selectedComplaint.createdAt).toLocaleString('id-ID')}</span>
                  </div>
                </div>
                
                <div className={`px-4 py-2 rounded-xl border-4 border-black font-black uppercase text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                    selectedComplaint.status === 'RESOLVED' ? 'bg-green-400' :
                    selectedComplaint.status === 'IN_PROGRESS' ? 'bg-blue-400 text-white' : 'bg-red-500 text-white'
                }`}>
                  STATUS: {selectedComplaint.status.replace('_', ' ')}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 flex flex-col">
                <div className="space-y-2 mb-8">
                  <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest ml-1">Laporan Pengguna:</p>
                  <div className="bg-white border-4 border-zinc-200 p-5 rounded-2xl shadow-inner">
                    <p className="text-sm font-bold text-zinc-700 leading-relaxed whitespace-pre-wrap">{selectedComplaint.description}</p>
                  </div>
                </div>

                <form onSubmit={handleResolveSubmit} className="bg-yellow-50 border-4 border-black p-6 rounded-3xl mt-auto space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 size={18} className="text-yellow-600"/> 
                    <h3 className="font-black uppercase text-lg italic tracking-tighter">Panel Respon Admin</h3>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Tulis Balasan Resmi</label>
                    <textarea 
                      required rows={4}
                      value={resolveForm.adminResponse}
                      onChange={(e) => setResolveForm({...resolveForm, adminResponse: e.target.value})}
                      placeholder="Tuliskan tanggapan profesional untuk menindaklanjuti keluhan pengguna..."
                      className="w-full p-4 border-4 border-black rounded-2xl font-bold outline-none focus:bg-white resize-none text-sm transition-colors"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-4 border-t-4 border-yellow-200">
                    <div className="w-full md:w-auto flex items-center gap-3">
                      <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest shrink-0">Pembaruan Status:</span>
                      <select 
                        value={resolveForm.status} 
                        onChange={(e) => setResolveForm({...resolveForm, status: e.target.value})}
                        className="p-3 bg-white border-4 border-black rounded-xl font-black uppercase text-xs outline-none cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>

                    <button 
                      type="submit" disabled={isSubmitting}
                      className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-xl font-black uppercase italic shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 active:shadow-none flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? <Loader2 className="animate-spin size-4"/> : <Send size={16}/>} Kirim & Update Status
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 p-10 text-center">
              <Inbox size={64} className="mb-4 text-zinc-200" />
              <h3 className="text-xl font-black uppercase italic text-zinc-300">Pilih Laporan</h3>
              <p className="text-xs font-bold mt-2">Silakan pilih keluhan dari daftar antrean untuk memberikan tanggapan.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}