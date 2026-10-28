"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) return;
  } catch {
    // jatuh ke fetch
  }
  fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => undefined);
}

// Mencatat kunjungan halaman dan klik pada elemen ber-atribut data-track. Tanpa cookie pelacak.
export function Track() {
  const pathname = usePathname();

  useEffect(() => {
    send({ type: "view", path: pathname, referrer: document.referrer });
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (target?.dataset.track) send({ type: "click", label: target.dataset.track, path: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
