"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyValue({ value, label, className }: { value: string; label: string; className?: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <><button type="button" className={className} onClick={async () => {
    try {
      await navigator.clipboard.writeText(value); setStatus("copied");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), 2200);
    } catch { setStatus("error"); }
  }}>{status === "copied" ? <Check size={15}/> : <Copy size={15}/>} {status === "copied" ? "Berhasil disalin" : label}</button><span role="status">{status === "error" ? "Tidak dapat menyalin otomatis. Silakan pilih dan salin teks di atas." : ""}</span></>;
}
