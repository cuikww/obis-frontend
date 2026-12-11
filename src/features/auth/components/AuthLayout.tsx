import React from 'react';
import Logo from '@/components/brand/Logo';

type Props = { children: React.ReactNode; title: string; subtitle?: string; hint?: string };

export const AuthLayout = ({ children, title, subtitle, hint = 'Lengkapi data untuk melanjutkan perjalananmu.' }: Props) => {
  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#fffdf5] text-ink">
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r-2 border-ink bg-brand-400 p-12 lg:flex xl:p-16">
        <Logo tone="on-brand" />
        <div>
          <p className="max-w-md font-display text-4xl leading-tight font-extrabold xl:text-5xl">
            {subtitle ?? 'Lombok ke Bali, tanpa antre di loket.'}
          </p>
          <div className="card mt-10 overflow-hidden !bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/bus-side-view.svg" alt="" className="h-full w-full object-contain" />
          </div>
        </div>
        <p className="text-sm font-bold text-ink/70">Tiket bus antarkota Lombok · Bali · Jawa Timur</p>
      </aside>

      <main id="konten" className="flex w-full items-center justify-center p-6 sm:p-10 lg:w-1/2 lg:p-16">
        <div className="w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />
          <h1 className="mb-2 border-l-8 border-brand-400 pl-4 font-display text-3xl font-extrabold sm:text-4xl">{title}</h1>
          <p className="mb-8 pl-6 text-sm font-semibold text-zinc-600">{hint}</p>
          {children}
        </div>
      </main>
    </div>
  );
};
