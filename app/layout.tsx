import "./globals.css";
import { Toaster } from "sonner";
import type { Metadata } from "next";
import localFont from "next/font/local";

const display = localFont({ src: "../public/fonts/CormorantGaramond[wght].ttf", weight: "300 700", variable: "--font-display", display: "swap" });
const script = localFont({ src: "../public/auto-flex/blush/reference/fonts/GreatVibes-Regular.ttf", weight: "400", variable: "--font-script", display: "swap" });
const body = localFont({ src: "../public/fonts/PlusJakartaSans[wght].ttf", weight: "200 800", variable: "--font-body", display: "swap" });
// Situs publik: satu keluarga sans-serif (Manrope). Judul tebal dan rapat, teks biasa lega.
const siteSans = localFont({ src: "../public/fonts/Manrope[wght].ttf", weight: "400 800", variable: "--font-site-body", display: "swap" });
const siteScript = localFont({ src: "../public/auto-flex/blush/cover/fonts/PinyonScript-Regular.ttf", weight: "400", variable: "--font-site-script", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: "Javiera Wedding", template: "%s | Javiera Wedding" },
  description: "Javiera Wedding merancang perayaan pernikahan yang personal, elegan, dan penuh makna.",
  openGraph: { type: "website", locale: "id_ID", siteName: "Javiera Wedding", title: "Javiera Wedding", description: "Javiera Wedding merancang perayaan pernikahan yang personal, elegan, dan penuh makna." },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${display.variable} ${script.variable} ${body.variable} ${siteSans.variable} ${siteScript.variable}`}>
      <body>{children}<Toaster richColors position="top-right" /></body>
    </html>
  );
}
