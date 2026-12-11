import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fffdf5] text-ink">
      <SiteHeader />
      <main id="konten" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/empty-search.svg" alt="" className="mb-6 w-64" />
        <p className="font-display text-6xl font-extrabold">404</p>
        <h1 className="mt-2 font-display text-2xl font-extrabold">Halaman ini nyasar</h1>
        <p className="mt-2 text-sm font-medium text-ink/70">Rute yang kamu tuju tidak ada atau sudah dipindahkan.</p>
        <Link href="/" className="btn-primary mt-8">Kembali ke beranda</Link>
      </main>
    </div>
  );
}
