"use client";

import { useState, type ReactNode } from "react";

/** <details> yang baru merender isinya saat pertama dibuka, agar daftar panjang tetap ringan. */
export function LazyDetails({ summary, children, className = "" }: { summary: ReactNode; children: ReactNode; className?: string }) {
  const [seen, setSeen] = useState(false);
  return <details className={className} onToggle={(event) => { if (event.currentTarget.open) setSeen(true); }}>{summary}{seen && children}</details>;
}
