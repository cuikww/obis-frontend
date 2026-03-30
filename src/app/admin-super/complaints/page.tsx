"use client";
import React, { useEffect, useState, useMemo } from 'react';
import { complaintApi } from '@/features/admin-super/services/complaintApi';
import { AdminComplaint } from '@/features/admin-super/types';
import { 
  Loader2, Search, Filter, MessageSquareWarning, Inbox, 
  CheckCircle2, Clock, Send, AlertCircle, ChevronLeft 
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
  const [showDetailOnMobile, setShowDetailOnMobile] = useState(false); // Toggle view untuk HP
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
      // Di desktop (lg), otomatis pilih yang pertama
      if (data.length > 0 && !selectedComplaint && window.innerWidth > 1024) {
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

  const handleSelectComplaint = (complaint: AdminComplaint) => {
    setSelectedComplaint(complaint);
    setShowDetailOnMobile(true);
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setIsSubmitting(true);
    try {
      await complaintApi.resolve(selectedComplaint.id, resolveForm);
      
      setAlertConfig({
        isOpen: true,
        title: 'Berhasil',
        message: 'Tanggapan terkirim dan status laporan diperbarui.',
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
        title: 'Gagal',
        message: error.response?.data?.message || 'Gagal menyimpan tanggapan.',
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center animate-pulse text-zinc-400 font-black uppercase tracking-widest text-xs">
        <Loader2 className="animate-spin mb-4 text-black" size={32} /> Memuat Data...
      </div>
    );
  }

  return (
    <div className="font-sans text-black space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-10">
      <AlertModal 
        {...alertConfig} 
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} 
      />
      
      {/* HEADER RESPONSIF */}
      <header className="border-b-4 border-black pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter leading-none">Keluhan</h1>
          <p className="text-zinc-500 font-bold text-[10px] md:text-sm uppercase tracking-widest mt-2">Manajemen Laporan Pengguna</p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
          <input 
            type="text" placeholder="Cari pelapor..."
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border-2 border-black rounded-xl font-bold outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:bg-yellow-50 transition-all text-xs"
          />
        </div>
      </header>

      {/* STATS: Grid 1 kolom di HP, 3 kolom di Desktop */}
      <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 ${showDetailOnMobile ? 'hidden lg:grid' : 'grid'}`}>
        <div className="p-5 bg-black text-white rounded-2xl border-4 border-black flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(250,204,21,1)]">
            <div className="font-black uppercase tracking-widest text-[10px]">Antrean</div>
            <div className="text-3xl font-black italic">{stats.pending}</div>
        </div>
        <div className="p-5 bg-white rounded-2xl border-4 border-black flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="font-black uppercase tracking-widest text-[10px] text-zinc-500">Proses</div>
            <div className="text-3xl font-black italic">{stats.processing}</div>
        </div>
        <div className="p-5 bg-white rounded-2xl border-4 border-black flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="font-black uppercase tracking-widest text-[10px] text-zinc-500">Selesai</div>
            <div className="text-3xl font-black italic">{stats.resolvedToday}</div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 md:gap-8 flex-1 lg:h-[650px]">
        
        {/* LIST VIEW (Sisi Kiri / Atas) */}
        <div className={`w-full lg:w-96 bg-zinc-100 border-4 border-black rounded-3xl md:rounded-4xl p-3 md:p-4 flex flex-col gap-4 overflow-hidden shadow-inner shrink-0 ${showDetailOnMobile ? 'hidden lg:flex' : 'flex'}`}>
          <div className="px-2 pt-2 pb-3 border-b-4 border-zinc-200 font-black uppercase text-[10px] tracking-widest text-zinc-400 flex justify-between">
            <span>Daftar Antrean</span>
            <span>{filteredData.length} Tiket</span>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1 pb-4">
            {filteredData.length > 0 ? filteredData.map(complaint => {
              const isSelected = selectedComplaint?.id === complaint.id;
              let statusStyle = "bg-red-500 text-white";
              if (complaint.status === 'IN_PROGRESS') statusStyle = "bg-blue-400 text-white";
              if (complaint.status === 'RESOLVED') statusStyle = "bg-green-400 text-black";

              return (
                <button 
                  key={complaint.id}
                  onClick={() => handleSelectComplaint(complaint)}
                  className={`w-full text-left p-4 rounded-xl border-2 md:border-4 transition-all relative overflow-hidden group ${
                    isSelected 
                      ? 'bg-yellow-400 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                      : 'bg-white border-transparent hover:border-black hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
                  }`}
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${statusStyle}`}></div>
                  <div className="pl-2 flex justify-between items-start mb-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-tighter ${statusStyle}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                    <span className={`text-[9px] font-bold ${isSelected ? 'text-black' : 'text-zinc-400'}`}>
                      {formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true, locale: localeID })}
                    </span>
                  </div>
                  <h4 className="pl-2 pr-2 font-black text-xs uppercase leading-tight truncate mb-1">{complaint.subject}</h4>
                  <p className={`pl-2 text-[10px] font-bold truncate ${isSelected ? 'text-black/70' : 'text-zinc-500'}`}>
                    Oleh: {complaint.user?.name || 'Customer'}
                  </p>
                </button>
              );
            }) : (
              <div className="text-center py-10 font-bold text-zinc-400 text-xs uppercase italic">Kosong.</div>
            )}
          </div>
        </div>

        {/* DETAIL VIEW (Sisi Kanan / Bawah) */}
        <div className={`flex-1 bg-white border-4 border-black rounded-3xl md:rounded-4xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col overflow-hidden ${!showDetailOnMobile ? 'hidden lg:flex' : 'flex'}`}>
          {selectedComplaint ? (
            <>
              {/* Back Button for Mobile */}
              <button 
                onClick={() => setShowDetailOnMobile(false)}
                className="lg:hidden flex items-center gap-1 p-4 bg-zinc-100 border-b-2 border-black font-black uppercase text-[10px] text-zinc-600 active:bg-zinc-200"
              >
                <ChevronLeft size={14}/> Kembali ke Daftar
              </button>

              <div className="p-5 md:p-8 bg-zinc-50 border-b-4 border-black flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="max-w-full overflow-hidden">
                  <h2 className="text-xl md:text-2xl font-black uppercase italic tracking-tighter leading-tight pb-1 truncate">
                    {selectedComplaint.subject}
                  </h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-2">
                    <span className="flex items-center gap-1.5"><MessageSquareWarning size={12} className="text-zinc-400"/> {selectedComplaint.user?.name}</span>
                    <span className="flex items-center gap-1.5"><Clock size={12} className="text-zinc-400"/> {new Date(selectedComplaint.createdAt).toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
                
                <div className={`px-3 py-1.5 rounded-lg border-2 md:border-4 border-black font-black uppercase text-[9px] md:text-xs shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                    selectedComplaint.status === 'RESOLVED' ? 'bg-green-400' :
                    selectedComplaint.status === 'IN_PROGRESS' ? 'bg-blue-400 text-white' : 'bg-red-500 text-white'
                }`}>
                  {selectedComplaint.status}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-5 md:p-8 flex flex-col min-h-0">
                <div className="space-y-2 mb-8">
                  <p className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1">Laporan Pengguna:</p>
                  <div className="bg-zinc-50 border-2 md:border-4 border-zinc-200 p-4 md:p-5 rounded-2xl shadow-inner">
                    <p className="text-xs md:text-sm font-bold text-zinc-700 leading-relaxed whitespace-pre-wrap">{selectedComplaint.description}</p>
                  </div>
                </div>

                <form onSubmit={handleResolveSubmit} className="bg-yellow-50 border-2 md:border-4 border-black p-4 md:p-6 rounded-2xl md:rounded-3xl mt-auto space-y-4 md:space-y-6 mb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-yellow-600"/> 
                    <h3 className="font-black uppercase text-sm md:text-lg italic tracking-tighter">Respon Admin</h3>
                  </div>

                  <div className="space-y-2">
                    <textarea 
                      required rows={3}
                      value={resolveForm.adminResponse}
                      onChange={(e) => setResolveForm({...resolveForm, adminResponse: e.target.value})}
                      placeholder="Tuliskan balasan resmi..."
                      className="w-full p-3 md:p-4 border-2 md:border-4 border-black rounded-xl md:rounded-2xl font-bold outline-none focus:bg-white resize-none text-xs md:text-sm transition-colors shadow-inner"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
                    <div className="w-full sm:w-auto flex items-center gap-2">
                      <span className="text-[9px] font-black uppercase text-zinc-500 tracking-tighter shrink-0">Status:</span>
                      <select 
                        value={resolveForm.status} 
                        onChange={(e) => setResolveForm({...resolveForm, status: e.target.value})}
                        className="flex-1 sm:flex-none p-2 bg-white border-2 md:border-4 border-black rounded-lg md:rounded-xl font-black uppercase text-[10px] outline-none cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>

                    <button 
                      type="submit" disabled={isSubmitting}
                      className="w-full sm:w-auto bg-black text-white px-6 py-3.5 md:py-4 rounded-xl font-black uppercase italic text-[10px] md:text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,0.3)] hover:bg-yellow-400 hover:text-black transition-all active:translate-y-1 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? <Loader2 className="animate-spin size-3"/> : <Send size={14}/>} Update Laporan
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 p-10 text-center">
              <Inbox size={48} className="mb-4 text-zinc-200" />
              <h3 className="text-lg font-black uppercase italic text-zinc-300 tracking-widest">Pilih Laporan</h3>
              <p className="text-[10px] font-bold mt-2">Pilih tiket di sisi kiri untuk merespon.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}