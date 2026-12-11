"use client";
import React, { useState } from 'react';

const TONES = ['bg-brand-400', 'bg-sea-100', 'bg-lava-500/30', 'bg-brand-200'];

/** Logo PO dengan fallback inisial bila gambar kosong atau gagal dimuat. */
export default function PoAvatar({ name, src, size = 48, className = '' }: { name: string; src?: string | null; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const tone = TONES[name.length % TONES.length];
  const box = { width: size, height: size };
  if (!src || failed) {
    return (
      <span style={box} className={`flex shrink-0 items-center justify-center rounded-xl border-2 border-ink font-display font-extrabold ${tone} ${className}`} aria-hidden>
        <span style={{ fontSize: size * 0.38 }}>{initials}</span>
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={`Logo ${name}`} style={box} onError={() => setFailed(true)} className={`shrink-0 rounded-xl border-2 border-ink bg-white object-cover ${className}`} />;
}
