import { Heart } from "lucide-react";
import { designVars } from "./design";
import { resolveDesign } from "./resolve";

type ClosedEvent = { groomName: string; brideName: string; template: string; design?: unknown; eventDate: string; venue: string };

export function InvitationClosed({ event, reason }: { event: ClosedEvent; reason: "unpublished" | "expired" }) {
  const design = resolveDesign(event.template, event.design);
  return (
    <main style={designVars(design) as React.CSSProperties} className="grid min-h-screen place-items-center bg-[color:var(--inv-deep)] px-6 text-center text-[color:var(--inv-on-deep)]">
      <div className="max-w-md">
        <Heart className="mx-auto text-[color:var(--inv-accent)]" fill="currentColor" size={26} />
        <h1 style={{ fontFamily: "var(--inv-display)" }} className="mt-6 text-4xl">{event.groomName} <span className="opacity-60">&</span> {event.brideName}</h1>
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
