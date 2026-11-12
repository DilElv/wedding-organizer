"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";

export type SearchEntry = { key: string; text: string; node: React.ReactNode };

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();

// Daftar dengan kotak cari. Isi kartu dirender di server; komponen ini hanya menyaring yang tampil.
// Semua kata kunci harus ditemukan (urutan bebas), jadi "dekor padang" cocok dengan "Dekorasi adat Padang".
export function SearchList({ entries, placeholder, label, className = "", listClassName = "", empty = "Tidak ada yang cocok. Coba kata lain." }: {
  entries: SearchEntry[]; placeholder: string; label: string; className?: string; listClassName?: string; empty?: string;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const index = useMemo(() => entries.map((e) => ({ ...e, hay: norm(e.text) })), [entries]);
  const words = norm(deferred).split(" ").filter(Boolean);
  const shown = words.length ? index.filter((e) => words.every((w) => e.hay.includes(w))) : index;

  return (
    <div className={className}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">{label}</span>
          <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} enterKeyHint="search"
            className="min-h-12 w-full rounded-full border border-ink/15 bg-white/90 pl-11 pr-12 text-base text-ink placeholder:text-ink/45 focus:border-gold-deep focus:ring-2 focus:ring-gold/40" />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian" className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink/55 hover:bg-ink/5">
              <X size={18} aria-hidden />
            </button>
          )}
        </label>
        <p aria-live="polite" className="text-sm text-ink/55">{words.length ? `${shown.length} dari ${entries.length} cocok` : `${entries.length} pilihan`}</p>
      </div>
      {shown.length === 0 ? (
        <p className="mt-10 rounded-[22px] border border-dashed border-ink/15 px-6 py-12 text-center text-ink/60">{empty}</p>
      ) : (
        <ul className={listClassName}>{shown.map((e) => <li key={e.key} className="min-w-0">{e.node}</li>)}</ul>
      )}
    </div>
  );
}
