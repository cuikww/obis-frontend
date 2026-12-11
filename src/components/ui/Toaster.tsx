"use client";
import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { NOTIFY_EVENT, NotifyDetail } from '@/lib/notify';

const STYLE = {
  success: { icon: CheckCircle2, bar: 'bg-emerald-400', label: 'Berhasil' },
  error: { icon: AlertCircle, bar: 'bg-lava-500', label: 'Perlu perhatian' },
  info: { icon: Info, bar: 'bg-brand-400', label: 'Info' },
} as const;

export default function Toaster() {
  const [items, setItems] = useState<NotifyDetail[]>([]);

  useEffect(() => {
    const onNotify = (e: Event) => {
      const detail = (e as CustomEvent<NotifyDetail>).detail;
      setItems((prev) => [...prev.slice(-3), detail]);
      window.setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== detail.id)), 5000);
    };
    window.addEventListener(NOTIFY_EVENT, onNotify);
    return () => window.removeEventListener(NOTIFY_EVENT, onNotify);
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-[999] flex flex-col items-center gap-3 px-4"
    >
      {items.map((t) => {
        const s = STYLE[t.type];
        const Icon = s.icon;
        return (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-md animate-toast-in items-start gap-3 overflow-hidden rounded-2xl border-2 border-ink bg-white p-4 pl-5 shadow-brut"
          >
            <span className={`absolute inset-y-0 left-0 w-2 ${s.bar}`} aria-hidden />
            <Icon size={20} className="mt-0.5 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold tracking-widest text-zinc-500 uppercase">{s.label}</p>
              <p className="text-sm font-semibold break-words text-ink">{t.message}</p>
            </div>
            <button
              onClick={() => setItems((prev) => prev.filter((i) => i.id !== t.id))}
              className="shrink-0 text-zinc-400 transition hover:text-ink"
              aria-label="Tutup notifikasi"
            >
              <X size={18} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
