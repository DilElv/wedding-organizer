import "./globals.css";
import { Toaster } from "sonner";
import type { Metadata } from "next";
import { Cormorant_Garamond, Great_Vibes, Plus_Jakarta_Sans } from "next/font/google";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-display", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: { default: "BikinSaaS | Wedding Guestbook & QR Check-in", template: "%s | BikinSaaS" },
  description: "Kelola undangan digital, RSVP, guestbook, dan QR check-in pernikahan dalam satu tempat.",
  openGraph: { type: "website", locale: "id_ID", siteName: "BikinSaaS", title: "BikinSaaS | Wedding Guestbook & QR Check-in", description: "Solusi undangan digital dan check-in acara yang rapi, cepat, dan terukur." },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${script.variable} ${body.variable}`}>
      <body>{children}<Toaster richColors position="top-right" /></body>
    </html>
  );
}
