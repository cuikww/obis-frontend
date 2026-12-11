import React from 'react';
import Link from 'next/link';

interface LogoProps {
  href?: string;
  /** "dark" = teks hitam (latar terang), "light" = teks krem (latar gelap) */
  tone?: 'dark' | 'light' | 'on-brand';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = { sm: { box: 30, text: 'text-lg' }, md: { box: 38, text: 'text-2xl' }, lg: { box: 52, text: 'text-4xl' } };

export default function Logo({ href = '/', tone = 'dark', size = 'md', className = '' }: LogoProps) {
  const s = SIZES[size];
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.svg" alt="" width={s.box} height={s.box} className="shrink-0" />
      <span className={`font-display ${s.text} leading-none font-extrabold tracking-tight ${tone === 'light' ? 'text-cream' : 'text-ink'}`}>
        Lalo<span className={tone === 'dark' ? 'text-brand-500' : tone === 'light' ? 'text-brand-400' : 'text-cream [text-shadow:2px_2px_0_#14110f]'}>Bus</span>
      </span>
    </span>
  );
  if (!href) return content;
  return (
    <Link href={href} aria-label="LaloBus, ke beranda" className="inline-flex rounded-lg">
      {content}
    </Link>
  );
}
