import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { PwaRegister } from "@/components/pwa";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tabungan Siswa — Aplikasi Tabungan Sekolah Digital",
  description:
    "Kelola tabungan siswa secara digital, transparan, dan mudah. Setoran, penarikan, buku tabungan digital, laporan, rekonsiliasi, dan portal orang tua dalam satu platform.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Tabungan Siswa" },
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
