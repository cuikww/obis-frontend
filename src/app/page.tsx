"use client";
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight, ArrowLeftRight, CalendarDays, Check, Copy, Loader2, MapPin, MapPinned, Search as SearchIcon,
  ShieldCheck, LayoutGrid, QrCode, BellRing, RotateCcw, Star, Users, Clock, Bus,
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { customerApi } from '@/features/customer/services/customerApi';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import PoAvatar from '@/components/ui/PoAvatar';
import { notify } from '@/lib/notify';
import { addDays, formatDuration, formatRupiah, shortCity, toDateInput } from '@/lib/format';

interface PopularRoute { originCity: string; destinationCity: string; minPrice: number; tripCount: number; durationHours: number }
interface PublicReview { id: string; rating: number; comment: string; replyComment?: string | null; createdAt: string; user: { name: string }; poBus: { id: string; name: string; logoUrl?: string | null } }

const FEATURES = [
  { icon: ShieldCheck, title: 'Armada terverifikasi', text: 'Hanya PO resmi yang tayang. Setiap bus punya data fasilitas, foto, dan ulasan penumpang.' },
  { icon: LayoutGrid, title: 'Pilih kursi sendiri', text: 'Lihat denah kursi real-time dan pilih posisi favoritmu sebelum membayar.' },
  { icon: QrCode, title: 'Bayar tanpa ribet', text: 'QRIS, transfer bank, atau e-wallet. Konfirmasi otomatis begitu pembayaran masuk.' },
  { icon: BellRing, title: 'E-tiket dan pengingat', text: 'Tiket QR tersimpan di akunmu dan pengingat keberangkatan dikirim lewat email.' },
  { icon: RotateCcw, title: 'Refund transparan', text: 'Ajukan pembatalan dari riwayat tiket. Batas waktu dan potongan terlihat sejak awal.' },
];

const STEPS = [
  { n: '01', title: 'Cari rute', text: 'Pilih kota asal, tujuan, dan tanggal. Bandingkan jadwal, harga, dan fasilitas.' },
  { n: '02', title: 'Pilih kursi', text: 'Tentukan kursi dari denah bus, isi data penumpang, lalu pakai kode promo bila ada.' },
  { n: '03', title: 'Bayar dan berangkat', text: 'Selesaikan pembayaran dalam 15 menit. E-tiket langsung tersedia di Tiket Saya.' },
];

const FAQ = [
  { q: 'Berapa lama batas waktu pembayaran?', a: 'Pesananmu ditahan selama 15 menit. Bila belum dibayar, kursi otomatis dibuka kembali untuk penumpang lain.' },
  { q: 'Apakah tiket bisa dibatalkan?', a: 'Bisa. Ajukan refund dari menu Tiket Saya selama masih dalam batas waktu yang ditetapkan PO. Potongan dan batas waktunya ditampilkan di halaman refund.' },
  { q: 'Bagaimana cara menunjukkan tiket saat naik bus?', a: 'Buka Tiket Saya, pilih pesanan berstatus sukses, lalu tunjukkan e-tiket berkode QR kepada kru. Tidak perlu mencetak.' },
  { q: 'Bisa memesan untuk lebih dari satu orang?', a: 'Bisa, hingga 4 kursi dalam satu pesanan. Isi nama dan usia tiap penumpang saat checkout.' },
  { q: 'Saya pemilik PO bus. Bagaimana bergabung?', a: 'Hubungi admin LaloBus untuk mendapatkan kunci aktivasi, lalu daftar lewat halaman Aktivasi Akun Mitra PO.' },
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [cities, setCities] = useState<string[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [routes, setRoutes] = useState<PopularRoute[]>([]);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState(toDateInput(addDays(1)));
  const [pax, setPax] = useState('1');

  useEffect(() => {
    if (user?.role === 'admin-po') router.replace('/admin-po/dashboard');
    else if (user?.role === 'super-admin') router.replace('/admin-super/dashboard');
  }, [user, router]);

  useEffect(() => {
    Promise.allSettled([
      customerApi.getTerminals(),
      customerApi.getPublicPromos(),
      customerApi.getPopularRoutes(6),
      customerApi.getAllReviews(),
    ]).then(([t, p, r, rv]) => {
      if (t.status === 'fulfilled') setCities(Array.from(new Set<string>(t.value.map((x: any) => x.cityName))).sort());
      if (p.status === 'fulfilled') setPromos(p.value);
      if (r.status === 'fulfilled') setRoutes(r.value);
      if (rv.status === 'fulfilled') setReviews(rv.value);
      setLoading(false);
    });
  }, []);

  // Rangkuman PO dari ulasan publik: rata-rata rating dan jumlah ulasan
  const partners = useMemo(() => {
    const map = new Map<string, { id: string; name: string; logo?: string | null; sum: number; n: number }>();
    reviews.forEach((r) => {
      const cur = map.get(r.poBus.id) ?? { id: r.poBus.id, name: r.poBus.name, logo: r.poBus.logoUrl, sum: 0, n: 0 };
      cur.sum += r.rating; cur.n += 1; map.set(r.poBus.id, cur);
    });
    return [...map.values()].map((p) => ({ ...p, avg: p.sum / p.n })).sort((a, b) => b.avg - a.avg);
  }, [reviews]);

  const topReviews = useMemo(() => reviews.filter((r) => r.rating >= 4 && r.comment.length > 40).slice(0, 3), [reviews]);

  const go = (o: string, d: string, dt: string, p: string) =>
    router.push(`/search?origin=${encodeURIComponent(o)}&destination=${encodeURIComponent(d)}&date=${dt}&pax=${p}`);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination || !date) return notify('Lengkapi kota asal, tujuan, dan tanggal.', 'error');
    if (origin === destination) return notify('Kota asal dan tujuan tidak boleh sama.', 'error');
    go(origin, destination, date, pax);
  };

  const swap = () => { setOrigin(destination); setDestination(origin); };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopied(code);
    notify(`Kode ${code} tersalin.`, 'success');
    setTimeout(() => setCopied(null), 2000);
  };

  if (user && user.role !== 'customer') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream" role="status" aria-label="Mengalihkan">
        <Loader2 className="animate-spin" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffdf5] text-ink">
      <SiteHeader />

      <main id="konten">
        {/* ============ HERO ============ */}
        <section className="relative overflow-hidden border-b-2 border-ink bg-brand-400">
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(var(--color-ink)_1.2px,transparent_1.2px)] [background-size:22px_22px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-32 md:grid-cols-[1.05fr_0.95fr] md:px-6 md:pt-16 md:pb-36">
            <div className="animate-rise">
              <span className="chip mb-5 bg-cream"><MapPin size={14} /> Lombok · Bali · Jawa</span>
              <h1 className="font-display text-[2.6rem] leading-[1.02] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
                Antarpulau,<br />tanpa <span className="relative inline-block"><span className="relative z-10">antre.</span><span aria-hidden className="absolute inset-x-0 bottom-1 z-0 h-3.5 -rotate-1 bg-white sm:h-5" /></span>
              </h1>
              <p className="mt-5 max-w-lg text-base font-medium text-ink/75 sm:text-lg">
                Pesan tiket bus Lombok–Bali–Jawa dari rumah. Pilih kursi sendiri, bayar lewat QRIS, dan e-tiket langsung ada di ponselmu.
              </p>
              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
                {[['4', 'PO mitra'], ['6', 'rute aktif'], ['QR', 'e-tiket digital']].map(([v, l]) => (
                  <div key={l} className="flex items-baseline gap-2"><dt className="font-display text-3xl font-extrabold">{v}</dt><dd className="font-bold text-ink/70">{l}</dd></div>
                ))}
              </dl>
            </div>
            <div className="animate-rise [animation-delay:120ms] hidden md:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/hero-scene.svg" alt="Bus LaloBus melintas di jalan pesisir dengan latar Gunung Rinjani" className="w-full rounded-[28px] border-2 border-ink shadow-brut-lg" width={640} height={500} />
            </div>
          </div>
        </section>

        {/* ============ FORM CARI ============ */}
        <section id="cari" className="relative z-10 mx-auto -mt-24 max-w-6xl scroll-mt-24 px-4 md:-mt-28 md:px-6">
          <form onSubmit={handleSearch} className="card rounded-3xl p-5 shadow-brut-lg md:p-7" aria-label="Cari tiket bus">
            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-zinc-500 uppercase"><MapPin size={13} /> Asal</span>
                <select required value={origin} onChange={(e) => setOrigin(e.target.value)} className="field h-13 appearance-none bg-[right_1rem_center]">
                  <option value="">{loading ? 'Memuat kota...' : 'Pilih kota asal'}</option>
                  {cities.map((c) => <option key={c} value={c}>{shortCity(c)}</option>)}
                </select>
              </label>
              <button type="button" onClick={swap} aria-label="Tukar kota asal dan tujuan" className="btn-light mx-auto h-11 w-11 rounded-full p-0 md:mb-1 md:rotate-0">
                <ArrowLeftRight size={18} />
              </button>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-zinc-500 uppercase"><MapPinned size={13} /> Tujuan</span>
                <select required value={destination} onChange={(e) => setDestination(e.target.value)} className="field h-13">
                  <option value="">{loading ? 'Memuat kota...' : 'Pilih kota tujuan'}</option>
                  {cities.map((c) => <option key={c} value={c}>{shortCity(c)}</option>)}
                </select>
              </label>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-zinc-500 uppercase"><CalendarDays size={13} /> Tanggal berangkat</span>
                <input required type="date" value={date} min={toDateInput(new Date())} onChange={(e) => setDate(e.target.value)} className="field h-13" />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold tracking-widest text-zinc-500 uppercase"><Users size={13} /> Penumpang</span>
                <select value={pax} onChange={(e) => setPax(e.target.value)} className="field h-13">
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} orang</option>)}
                </select>
              </label>
              <button type="submit" disabled={loading} className="btn-dark h-13 self-end px-8 text-base sm:col-span-2 lg:col-span-1">
                {loading ? <Loader2 className="animate-spin" size={20} /> : <SearchIcon size={20} />} Cari tiket
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="text-zinc-500">Cepat:</span>
              {[['Hari ini', 0], ['Besok', 1], ['Lusa', 2], ['Akhir pekan', -1]].map(([label, off]) => (
                <button
                  key={label as string}
                  type="button"
                  onClick={() => {
                    if (off === -1) { const d = addDays(0); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); setDate(toDateInput(d)); }
                    else setDate(toDateInput(addDays(off as number)));
                  }}
                  className="chip transition hover:bg-brand-200"
                >
                  {label}
                </button>
              ))}
            </div>
          </form>
        </section>

        {/* ============ RUTE POPULER ============ */}
        <section id="rute" className="mx-auto mt-20 max-w-6xl scroll-mt-24 px-4 md:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Rute populer</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Mau ke mana minggu ini?</h2>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)
              : routes.map((r, i) => (
                <button
                  key={`${r.originCity}-${r.destinationCity}`}
                  onClick={() => go(r.originCity, r.destinationCity, toDateInput(addDays(1)), '1')}
                  className="card group animate-rise p-5 text-left transition hover:-translate-y-1 hover:shadow-brut-lg"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex items-center gap-2 font-display text-xl font-extrabold">
                    <span>{shortCity(r.originCity)}</span>
                    <ArrowRight size={18} className="shrink-0 text-brand-500 transition group-hover:translate-x-1" />
                    <span>{shortCity(r.destinationCity)}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-zinc-600">
                    <span className="chip"><Clock size={13} /> ± {formatDuration(r.durationHours)}</span>
                    <span className="chip"><Bus size={13} /> {r.tripCount} jadwal</span>
                  </div>
                  <div className="mt-5 flex items-end justify-between border-t-2 border-dashed border-ink/20 pt-4">
                    <div>
                      <p className="text-[11px] font-bold tracking-widest text-zinc-500 uppercase">Mulai dari</p>
                      <p className="font-display text-2xl font-extrabold">{formatRupiah(r.minPrice)}</p>
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-ink bg-brand-400 shadow-brut-sm transition group-hover:bg-brand-300"><ArrowRight size={18} /></span>
                  </div>
                </button>
              ))}
          </div>
        </section>

        {/* ============ PROMO ============ */}
        {promos.length > 0 && (
          <section id="promo" className="mx-auto mt-20 max-w-6xl scroll-mt-24 px-4 md:px-6">
            <p className="eyebrow">Promo</p>
            <h2 className="mb-8 font-display text-3xl font-extrabold tracking-tight md:text-4xl">Hemat di perjalananmu</h2>
            <div className="custom-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pt-1 pb-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
              {promos.map((p, i) => {
                const tones = ['bg-brand-400', 'bg-sea-100', 'bg-white', 'bg-lava-500/25'];
                return (
                  <div key={p.id} className={`card relative min-w-[270px] shrink-0 snap-center overflow-hidden p-5 md:min-w-0 ${tones[i % tones.length]}`}>
                    <div aria-hidden className="absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-ink bg-[#fffdf5]" />
                    <div aria-hidden className="absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-ink bg-[#fffdf5]" />
                    <p className="text-[11px] font-extrabold tracking-widest uppercase opacity-70">Khusus {p.poBus?.name}</p>
                    <p className="mt-2 font-display text-5xl font-extrabold">{p.discountPercentage}<span className="text-3xl">%</span> <span className="text-xl font-bold">off</span></p>
                    <p className="mt-1 text-xs font-semibold opacity-70">Berlaku hingga {new Date(p.validUntil).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <button onClick={() => copyCode(p.code)} className="btn-light btn-sm mt-5 w-full justify-between" aria-label={`Salin kode promo ${p.code}`}>
                      <span className="tracking-[0.2em]">{p.code}</span>
                      {copied === p.code ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ============ KEUNGGULAN ============ */}
        <section className="mx-auto mt-20 max-w-6xl px-4 md:px-6">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="eyebrow">Kenapa LaloBus</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Perjalanan jauh, urusan tiket jadi ringan.</h2>
              <p className="mt-4 font-medium text-ink/70">Dirancang untuk penumpang antarpulau yang butuh kepastian kursi, harga jelas, dan bukti tiket yang mudah ditunjukkan.</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((f, i) => (
                <li key={f.title} className={`card p-5 ${i === 0 ? 'sm:col-span-2 bg-brand-100' : ''}`}>
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-ink bg-white shadow-brut-sm"><f.icon size={22} /></span>
                  <h3 className="font-display text-lg font-extrabold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed font-medium text-ink/70">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ============ CARA PESAN ============ */}
        <section className="mx-auto mt-20 max-w-6xl px-4 md:px-6">
          <div className="rounded-[32px] border-2 border-ink bg-ink p-6 text-cream shadow-brut-lg md:p-12">
            <p className="eyebrow !text-brand-400">Cara pesan</p>
            <h2 className="mb-10 font-display text-3xl font-extrabold tracking-tight md:text-4xl">Tiga langkah, selesai.</h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="relative">
                  <span className="font-display text-6xl font-extrabold text-brand-400/90">{s.n}</span>
                  <h3 className="mt-2 font-display text-xl font-extrabold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ============ MITRA & ULASAN ============ */}
        {partners.length > 0 && (
          <section className="mx-auto mt-20 max-w-6xl px-4 md:px-6">
            <p className="eyebrow">Mitra PO</p>
            <h2 className="mb-8 font-display text-3xl font-extrabold tracking-tight md:text-4xl">Dipercaya penumpang</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {partners.map((p) => (
                <div key={p.id} className="card flex items-center gap-4 p-4">
                  <PoAvatar name={p.name} src={p.logo} size={56} />
                  <div className="min-w-0">
                    <p className="truncate font-display font-extrabold">{p.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-sm font-bold"><Star size={15} className="fill-brand-400 text-ink" /> {p.avg.toFixed(1)} <span className="font-medium text-zinc-500">({p.n} ulasan)</span></p>
                  </div>
                </div>
              ))}
            </div>
            {topReviews.length > 0 && (
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {topReviews.map((r) => (
                  <figure key={r.id} className="card flex flex-col justify-between bg-cream p-6">
                    <blockquote className="text-[15px] leading-relaxed font-medium">“{r.comment}”</blockquote>
                    <figcaption className="mt-5 flex items-center justify-between border-t-2 border-dashed border-ink/20 pt-4 text-sm">
                      <span><span className="font-extrabold">{r.user.name}</span><br /><span className="text-xs font-semibold text-zinc-500">naik {r.poBus.name}</span></span>
                      <span className="flex" aria-label={`Rating ${r.rating} dari 5`}>{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} className="fill-brand-400 text-ink" />)}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ============ FAQ ============ */}
        <section className="mx-auto mt-20 max-w-3xl px-4 md:px-6">
          <p className="eyebrow text-center">FAQ</p>
          <h2 className="mb-8 text-center font-display text-3xl font-extrabold tracking-tight md:text-4xl">Pertanyaan yang sering muncul</h2>
          <div className="space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="card group overflow-hidden px-5 py-4 open:bg-brand-50">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-white text-lg leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed font-medium text-ink/75">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ============ CTA MITRA ============ */}
        <section className="mx-auto mt-20 max-w-6xl px-4 md:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[32px] border-2 border-ink bg-brand-400 p-8 shadow-brut-lg md:flex-row md:items-center md:p-12">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Punya armada bus?</h2>
              <p className="mt-2 max-w-xl font-medium text-ink/75">Kelola jadwal, denah kursi, promo, dan pencairan dana dalam satu dasbor. Daftarkan PO-mu sebagai mitra LaloBus.</p>
            </div>
            <Link href="/register/admin-po" className="btn-dark px-7 py-3.5 text-base">Jadi mitra PO <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
