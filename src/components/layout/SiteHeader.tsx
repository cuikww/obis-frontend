"use client";
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, Ticket, UserRound, X, ChevronDown, LifeBuoy } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import { useAuthStore } from '@/features/auth/store/useAuthStore';

const NAV = [
  { href: '/#cari', label: 'Cari Tiket' },
  { href: '/#rute', label: 'Rute Populer' },
  { href: '/#promo', label: 'Promo' },
  { href: '/guide', label: 'Panduan' },
];

export default function SiteHeader() {
  const { user, logout } = useAuthStore();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => { setOpen(false); setMenu(false); }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  // Render akun hanya setelah mount agar tidak mismatch dengan state tersimpan di localStorage
  const authed = mounted && user;

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-[72px] md:px-6">
        <Logo />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3.5 py-2 text-sm font-bold text-ink/80 transition hover:bg-brand-200 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {authed ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenu((v) => !v)}
                aria-expanded={menu}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white py-1.5 pr-2.5 pl-1.5 text-sm font-bold shadow-brut-sm transition hover:bg-brand-100"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-400 font-display text-base font-extrabold">
                  {user!.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[110px] truncate sm:block">{user!.name.split(' ')[0]}</span>
                <ChevronDown size={16} className={`transition ${menu ? 'rotate-180' : ''}`} />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-56 animate-toast-in overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-brut">
                  <Link role="menuitem" href="/history" className="flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand-100"><Ticket size={18} /> Tiket Saya</Link>
                  <Link role="menuitem" href="/profile" className="flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand-100"><UserRound size={18} /> Profil</Link>
                  <Link role="menuitem" href="/complaints" className="flex items-center gap-3 px-4 py-3 text-sm font-bold hover:bg-brand-100"><LifeBuoy size={18} /> Bantuan & Keluhan</Link>
                  <button role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-3 border-t-2 border-ink px-4 py-3 text-left text-sm font-bold text-lava-600 hover:bg-lava-500/10"><LogOut size={18} /> Keluar</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-light btn-sm hidden sm:inline-flex">Masuk</Link>
              <Link href="/register" className="btn-primary btn-sm">Daftar</Link>
            </>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-white md:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Navigasi seluler" className="border-t-2 border-ink bg-cream px-4 py-3 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-3 text-base font-bold hover:bg-brand-200">{n.label}</Link>
          ))}
          {!authed && <Link href="/login" className="block rounded-lg px-3 py-3 text-base font-bold hover:bg-brand-200">Masuk</Link>}
        </nav>
      )}
    </header>
  );
}
