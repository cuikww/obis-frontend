import React from 'react';
import Link from 'next/link';
import { Github } from 'lucide-react';
import Logo from '@/components/brand/Logo';

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t-2 border-ink bg-ink text-cream">
      <div className="road-dash h-1.5 w-full" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-6">
        <div className="space-y-4">
          <Logo tone="light" size="lg" />
          <p className="max-w-sm text-sm leading-relaxed text-cream/70">
            Platform pemesanan tiket bus antarpulau Lombok, Bali, dan Jawa. Pilih kursi sendiri, bayar online, dan simpan e-tiket di ponselmu.
          </p>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-extrabold tracking-[0.18em] text-brand-400 uppercase">Jelajahi</h3>
          <ul className="space-y-2.5 text-sm font-semibold">
            <li><Link className="hover:text-brand-400" href="/#cari">Cari tiket</Link></li>
            <li><Link className="hover:text-brand-400" href="/#rute">Rute populer</Link></li>
            <li><Link className="hover:text-brand-400" href="/guide">Panduan pemesanan</Link></li>
            <li><Link className="hover:text-brand-400" href="/complaints">Bantuan dan keluhan</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-extrabold tracking-[0.18em] text-brand-400 uppercase">Untuk mitra PO</h3>
          <ul className="space-y-2.5 text-sm font-semibold">
            <li><Link className="hover:text-brand-400" href="/register/admin-po">Aktivasi akun mitra</Link></li>
            <li><Link className="hover:text-brand-400" href="/login">Masuk dasbor</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/15">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-cream/60 md:flex-row md:items-center md:px-6">
          <p>© {new Date().getFullYear()} LaloBus. Proyek portofolio; data operator dan perjalanan bersifat contoh.</p>
          <a href="https://github.com/cuikww" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold hover:text-brand-400">
            <Github size={14} /> github.com/cuikww
          </a>
        </div>
      </div>
    </footer>
  );
}
