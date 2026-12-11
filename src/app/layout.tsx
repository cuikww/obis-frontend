import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import Toaster from "@/components/ui/Toaster";

const SITE_URL = "https://lalobus.online";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LaloBus | Tiket Bus Antarpulau Lombok, Bali, Jawa",
    template: "%s | LaloBus",
  },
  description:
    "Pesan tiket bus Lombok, Bali, dan Jawa secara online. Pilih kursi sendiri, bayar lewat QRIS atau transfer, dan e-tiket langsung di genggamanmu.",
  applicationName: "LaloBus",
  keywords: ["tiket bus", "bus Lombok", "bus Bali", "Mataram Denpasar", "pesan tiket bus online", "LaloBus"],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "LaloBus",
    title: "LaloBus | Tiket Bus Antarpulau Lombok, Bali, Jawa",
    description: "Pesan tiket bus antarpulau dengan pilih kursi, e-tiket, dan pembayaran online.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "LaloBus: tiket bus antarpulau" }],
  },
  twitter: { card: "summary_large_image", title: "LaloBus", description: "Tiket bus Lombok, Bali, Jawa.", images: ["/og-image.png"] },
};

export const viewport: Viewport = {
  themeColor: "#ffc61a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1000] focus:rounded-lg focus:border-2 focus:border-ink focus:bg-brand-400 focus:px-4 focus:py-2 focus:font-bold"
        >
          Lewati ke konten utama
        </a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
