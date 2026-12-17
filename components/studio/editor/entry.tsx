"use client";

import { useCallback, useMemo, useState, type ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveCanvas, uploadSnapshotLayer } from "@/app/(dashboard)/events/canvas-actions";
import { autoFlexCanvas } from "@/lib/canvas/auto-flex";
import type { Doc } from "@/lib/canvas/schema";
import { makeVars } from "../render";
import { TemplateSnapshot } from "../snapshot";
import { StudioEditor } from "./editor";

/**
 * Pintu masuk Studio. Bila `snapshot`, template terpilih disalin persis lebih dulu
 * (lihat snapshot.tsx), disimpan sebagai draf, baru editor dibuka.
 */
export function StudioEntry({ snapshot, ...props }: ComponentProps<typeof StudioEditor> & { snapshot: boolean }) {
  const [doc, setDoc] = useState<Doc | null>(snapshot ? null : props.initial);
  const upload = useCallback(async (file: File) => { const form = new FormData(); form.set("file", file); const r = await uploadSnapshotLayer(props.eventId, form); return r.ok ? r.url ?? null : null; }, [props.eventId]);
  const vars = useMemo(() => makeVars({ event: props.event, guest: null, editing: true }), [props.event]);
  if (snapshot && !doc) return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#fbf7f1]">
      <div className="grid justify-items-center gap-3 text-center text-sm text-slate-600">
        <Loader2 className="animate-spin text-amber-600" size={28} aria-hidden />
        <p className="font-semibold text-slate-800">Menyalin template ke kanvas…</p>
        <p>Semua elemen template disalin persis agar bisa diedit.</p>
      </div>
      <TemplateSnapshot event={props.event} vars={vars} upload={upload} onDone={(captured) => {
        const next = captured ?? autoFlexCanvas(props.event);
        void saveCanvas(props.eventId, next, false).then(result => {
          if (result.ok) {
            const url = new URL(window.location.href);
            if (url.searchParams.has("fresh")) {
              url.searchParams.delete("fresh");
              window.history.replaceState(window.history.state, "", url);
            }
          } else toast.error(result.message);
        }).catch(() => toast.error("Draf salinan belum tersimpan.")).finally(() => setDoc(next));
      }} />
    </div>
  );
  return <StudioEditor {...props} initial={doc} />;
}
