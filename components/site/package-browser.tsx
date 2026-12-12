"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";

export type PackageEntry = { id: string; slug: string; title: string; category: string | null; text: string; card: React.ReactNode; detail: React.ReactNode };

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
const OTHER = "Paket lainnya";

// Daftar paket: filter kategori, kotak cari, kartu ringkas. Klik kartu membuka isi lengkap di jendela detail.
// Kartu dan detail dirender di server; komponen ini hanya mengatur yang tampil. Tautan /paket#paket-<slug> langsung membuka detailnya.
export function PackageBrowser({ entries }: { entries: PackageEntry[] }) {
  const [category, setCategory] = useState<string>("");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const deferred = useDeferredValue(query);

  const index = useMemo(() => entries.map((e) => ({ ...e, group: e.category?.trim() || OTHER, hay: norm(`${e.title} ${e.category ?? ""} ${e.text}`) })), [entries]);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of index) counts.set(e.group, (counts.get(e.group) ?? 0) + 1);
    return [...counts.entries()];
  }, [index]);
  const words = norm(deferred).split(" ").filter(Boolean);
  const shown = index.filter((e) => (!category || e.group === category) && words.every((w) => e.hay.includes(w)));
  const sections = categories.map(([name]) => ({ name, items: shown.filter((e) => e.group === name) })).filter((s) => s.items.length);
  const opened = index.find((e) => e.id === openId) ?? null;

  const open = useCallback((id: string) => {
    setOpenId(id);
    const entry = index.find((e) => e.id === id);
    if (entry) history.replaceState(null, "", `#paket-${entry.slug}`);
  }, [index]);
  const close = () => dialog.current?.close();

  // Buka detail dari tautan langsung (#paket-<slug>).
  useEffect(() => {
    const fromHash = () => {
      const slug = decodeURIComponent(location.hash.replace(/^#paket-/, ""));
      const entry = location.hash.startsWith("#paket-") ? index.find((e) => e.slug === slug) : null;
      if (entry) setOpenId(entry.id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [index]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (opened && !el.open) {
      el.showModal();
      document.documentElement.style.overflow = "hidden"; document.documentElement.classList.add("lenis-stopped");
    }
  }, [opened]);

  const onClose = () => {
    setOpenId(null);
    document.documentElement.style.overflow = ""; document.documentElement.classList.remove("lenis-stopped");
    if (location.hash.startsWith("#paket-")) history.replaceState(null, "", location.pathname + location.search);
  };

  const chip = (active: boolean) => `inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] transition-colors ${active ? "border-ink bg-ink text-pearl" : "border-ink/15 bg-white text-ink hover:border-gold-deep"}`;

  return (
    <div data-nosplit>
      <div className="flex flex-col gap-4">
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">Cari paket</span>
          <Search size={18} aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari paket, misalnya akad, 300 pax, atau catering" enterKeyHint="search"
            className="min-h-12 w-full rounded-full border border-ink/15 bg-white/90 pl-11 pr-12 text-base text-ink placeholder:text-ink/45 focus:border-gold-deep focus:ring-2 focus:ring-gold/40" />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian" className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink/55 hover:bg-ink/5">
              <X size={18} aria-hidden />
            </button>
          )}
        </label>
        {categories.length > 1 && (
          <div role="group" aria-label="Kategori paket" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <button type="button" aria-pressed={!category} onClick={() => setCategory("")} className={chip(!category)}>
              Semua<span className="text-sm tabular-nums opacity-60">{index.length}</span>
            </button>
            {categories.map(([name, count]) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(category === name ? "" : name)} className={chip(category === name)}>
                {name}<span className="text-sm tabular-nums opacity-60">{count}</span>
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite" className="text-sm text-ink/55">{shown.length === index.length ? `${index.length} paket` : `${shown.length} dari ${index.length} paket`}</p>
      </div>

      {sections.length === 0 ? (
        <p className="mt-10 rounded-[22px] border border-dashed border-ink/15 px-6 py-12 text-center text-ink/60">Tidak ada paket yang cocok. Coba kata lain atau pilih kategori Semua.</p>
      ) : (
        <div className="mt-10 space-y-14">
          {sections.map((section) => (
            <section key={section.name} aria-label={section.name}>
              {categories.length > 1 && (
                <h2 className="flex items-baseline gap-3 text-[clamp(1.6rem,3vw,2.2rem)] leading-tight">
                  {section.name}<span className="text-base tabular-nums text-ink/45">{section.items.length} paket</span>
                </h2>
              )}
              <ul className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((e) => (
                  <li key={e.id} className="min-w-0">
                    <button type="button" onClick={() => open(e.id)} aria-haspopup="dialog" className="group block h-full w-full rounded-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-deep">
                      {e.card}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <dialog ref={dialog} data-lenis-prevent onClose={onClose} aria-label={opened ? `Isi paket ${opened.title}` : "Isi paket"}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-auto max-h-[92dvh] w-[min(100%-1.5rem,54rem)] overflow-hidden rounded-[24px] bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/60 backdrop:backdrop-blur-sm">
        {opened && (
          <div className="relative max-h-[92dvh] overflow-y-auto overscroll-contain" data-lenis-prevent>
            <button type="button" onClick={close} aria-label="Tutup detail paket" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-pearl text-ink hover:bg-pearl-2">
              <X size={20} aria-hidden />
            </button>
            {opened.detail}
          </div>
        )}
      </dialog>
    </div>
  );
}
