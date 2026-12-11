// Format tampilan bersama (rupiah, nama kota, durasi, tanggal) agar konsisten di seluruh aplikasi.

export const formatRupiah = (n: number | string | null | undefined): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);

/** Rupiah ringkas untuk sumbu grafik: 80000000 -> "Rp80 jt" */
export const formatRupiahCompact = (n: number): string => {
  const v = Number(n) || 0;
  if (v >= 1_000_000_000) return `Rp${+(v / 1_000_000_000).toFixed(1)} M`;
  if (v >= 1_000_000) return `Rp${+(v / 1_000_000).toFixed(1)} jt`;
  if (v >= 1_000) return `Rp${Math.round(v / 1_000)} rb`;
  return `Rp${v}`;
};

/** "KOTA MATARAM" / "KAB. BANYUWANGI" -> "Mataram" / "Banyuwangi" */
export const shortCity = (name: string | null | undefined): string => {
  if (!name) return '';
  return name
    .replace(/^(KOTA ADM\.?|KOTA|KAB\.?|KABUPATEN)\s+/i, '')
    .toLowerCase()
    .replace(/\b\p{L}/gu, (c) => c.toUpperCase());
};

export const formatDuration = (hours: number): string => {
  const h = Math.max(0, Math.round(hours));
  return h >= 24 ? `${Math.floor(h / 24)} hari ${h % 24 ? `${h % 24} jam` : ''}`.trim() : `${h} jam`;
};

/** yyyy-mm-dd menurut zona waktu lokal perangkat (bukan UTC) */
export const toDateInput = (d: Date): string => {
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const addDays = (days: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const WITA = 'Asia/Makassar';
/** Jam:menit zona WITA (jadwal bus di Lombok-Bali), terlepas dari zona waktu perangkat */
export const formatTimeWita = (iso: string): string =>
  new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: WITA }).format(new Date(iso)).replace('.', ':');
export const hourWita = (iso: string): number =>
  Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: WITA }).format(new Date(iso))) % 24;
export const formatDateWita = (iso: string): string =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: WITA }).format(new Date(iso));
export const durationBetween = (a: string, b: string): string => {
  const mins = Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000);
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h}j ${m}m` : `${h} jam`;
};
