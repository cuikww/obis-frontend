# LaloBus — Frontend

Antarmuka web **LaloBus**, platform pemesanan tiket bus antarkota rute Lombok – Bali – Jawa Timur (nama internal proyek: OBIS). Live di **https://lalobus.online**.

## Fitur
- Pencarian jadwal (rute, tanggal, penumpang) dengan filter waktu & kelas bus, urutan harga/rating
- Pilih kursi, kode promo, pembayaran Midtrans, e-tiket, riwayat, refund, keluhan
- Dashboard **Admin PO** (armada, jadwal, tiket, promo, keuangan, penarikan dana) dan **Super Admin** (PO, aset, transaksi, keluhan)
- Desain neo-brutalist kuning/hitam, responsif, aksesibel (skip link, fokus terlihat, reduced-motion)

## Stack
Next.js 16 (App Router, standalone) · React 19 · Tailwind CSS v4 · Zustand · Recharts · Supabase Storage

## Menjalankan lokal
```bash
cp .env.example .env.local   # isi NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SUPABASE_*
npm install
npm run dev                  # http://localhost:3000
```
Backend: lihat repo `obis-backend` (default `http://localhost:8080/api`).

## Akun demo (setelah seed backend)
| Peran | Email | Kata sandi |
|---|---|---|
| Super admin | superadmin@lalobus.online | sesuai `SUPER_ADMIN_PASSWORD` / `LaloBus#2026` |
| Admin PO | admin.lalotrans@example.com | `LaloBus#2026` |
| Pelanggan | putu.ayu.lestari@example.com | `LaloBus#2026` |

Semua data demo fiktif.

## Deploy
Image `linux/arm64` dibangun di GitHub Actions (`.github/workflows/cd.yml`), dikirim ke GHCR, lalu dijalankan di VM bersama lewat Caddy. Rinciannya ada di `obis-backend/deploy/DEPLOY.md`.
