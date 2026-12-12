"use client";

import { useEffect, useState } from "react";
import { reloadIfStale } from "@/lib/stale-build";

/** Tampilan error yang ramah. Versi lama setelah rilis dimuat ulang otomatis. */
export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [reloading, setReloading] = useState(false);
  useEffect(() => {
    if (reloadIfStale(error)) setReloading(true);
    else console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto grid min-h-[50vh] max-w-md place-content-center gap-4 px-6 py-16 text-center">
      <h2 className="text-xl font-semibold">{reloading ? "Memuat versi terbaru…" : "Halaman gagal dimuat"}</h2>
      {!reloading && <>
        <p className="text-sm text-slate-600">Coba lagi. Bila masih gagal, muat ulang halaman. Data yang sudah tersimpan tidak hilang.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">Coba lagi</button>
          <button type="button" onClick={() => window.location.reload()} className="rounded-full border px-5 py-2.5 text-sm font-semibold">Muat ulang</button>
        </div>
        {error.digest && <p className="text-xs text-slate-400">Kode: {error.digest}</p>}
      </>}
    </div>
  );
}
