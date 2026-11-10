import { MessageCircle } from "lucide-react";

// Tombol chat melayang di pojok kanan bawah: satu ketukan langsung membuka WhatsApp admin dengan pesan otomatis.
// Bila nomor admin belum diisi di dashboard, tombol mengarah ke halaman Kontak agar tetap berguna.
export function WhatsAppFab({ href }: { href: string | null }) {
  return (
    <a href={href || "/kontak"} target="_blank" rel="noopener noreferrer" data-track="whatsapp" aria-label="Chat WhatsApp dengan admin"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_14px_34px_-12px_rgb(26_17_20/.55)] ring-2 ring-white/80 transition-transform hover:-translate-y-0.5 sm:bottom-6 sm:right-6">
      <MessageCircle size={26} aria-hidden />
    </a>
  );
}
