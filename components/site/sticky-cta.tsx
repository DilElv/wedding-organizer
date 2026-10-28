import Link from "next/link";
import { MessageCircle } from "lucide-react";

// Desktop: tombol bulat melayang. HP: bilah bawah dengan dua tindakan, selalu terjangkau ibu jari.
export function StickyCta({ whatsapp }: { whatsapp: string | null }) {
  if (!whatsapp) return null;
  return (
    <>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-track="whatsapp" aria-label="Chat WhatsApp"
        className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 place-items-center rounded-full bg-gold text-ink shadow-gold transition-transform hover:-translate-y-1 sm:grid">
        <MessageCircle size={24} aria-hidden />
      </a>
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t hairline bg-ink/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
        <Link href="/paket" className="btn-line !min-h-12 flex-1 !px-3 text-sm text-pearl">Lihat Paket</Link>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold !min-h-12 flex-[1.4] !px-3 text-sm">
          <MessageCircle size={17} aria-hidden /> Chat WhatsApp
        </a>
      </div>
    </>
  );
}
