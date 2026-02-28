import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* Tambahkan suppressHydrationWarning di tag body */}
      <body 
        className={inter.className} 
        suppressHydrationWarning={true}
      >
        {children}
      </body>
    </html>
  );
}