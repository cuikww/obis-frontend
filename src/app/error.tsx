'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="konten" className="flex min-h-screen flex-col items-center justify-center bg-[#fffdf5] px-6 text-center text-ink">
      <p className="font-display text-5xl font-extrabold">Ups</p>
      <h1 className="mt-2 font-display text-2xl font-extrabold">Terjadi kendala di perjalanan</h1>
      <p className="mt-2 max-w-sm text-sm font-medium text-ink/70">Coba muat ulang halaman. Jika masih terjadi, silakan kembali beberapa saat lagi.</p>
      <button onClick={reset} className="btn-primary mt-8">Coba lagi</button>
    </main>
  );
}
