import { Heart } from "lucide-react";

type ClosedEvent = { groomName: string; brideName: string; template: string; eventDate: string; venue: string };

export function InvitationClosed({ event, reason }: { event: ClosedEvent; reason: "unpublished" | "expired" }) {
  const minang = event.template === "MINANG";
  const noir = event.template === "NOIR";
  return (
    <main className={`grid min-h-screen place-items-center px-6 text-center ${minang ? "bg-[#3b080a] text-[#fdf1d6]" : noir ? "bg-[#080808] text-[#f6f1e6]" : "bg-[#faf9f4] text-[#26302a]"}`}>
      <div className="max-w-md">
        <Heart className={`mx-auto ${minang ? "text-[#d9b56a]" : noir ? "text-[#c9a86a]" : "text-[#8a7448]"}`} fill="currentColor" size={26} />
        <h1 className="font-display mt-6 text-4xl">{event.groomName} <span className="opacity-60">&</span> {event.brideName}</h1>
        <p className="mt-4 text-sm leading-7 opacity-75">
          {reason === "expired"
            ? "Masa aktif undangan ini telah berakhir. Terima kasih atas doa dan dukungan Anda."
            : "Undangan ini sedang tidak dipublikasikan oleh pemilik acara."}
        </p>
        <p className="mt-8 text-[10px] uppercase tracking-[0.3em] opacity-50">{event.venue}</p>
      </div>
    </main>
  );
}
