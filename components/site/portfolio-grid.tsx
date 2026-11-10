"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Photo } from "./art";

export type PortfolioCard = { slug: string; title: string; location?: string | null; dateLabel?: string | null; category?: string | null; cover?: string | null };

// Grid portofolio tidak seragam: kartu ke-1 dan ke-4 lebih tinggi supaya ritmenya terasa editorial.
export function PortfolioGrid({ items }: { items: PortfolioCard[] }) {
  const categories = useMemo(() => Array.from(new Set(items.map((item) => item.category).filter((c): c is string => Boolean(c)))), [items]);
  const [active, setActive] = useState("Semua");
  const visible = active === "Semua" ? items : items.filter((item) => item.category === active);
  return (
    <div>
      {categories.length > 0 && (
        <div role="group" aria-label="Filter jenis acara" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {["Semua", ...categories].map((category) => (
            <button key={category} type="button" onClick={() => setActive(category)} aria-pressed={active === category}
              className={`min-h-11 shrink-0 rounded-full border px-5 text-sm transition-colors ${active === category ? "border-ink bg-ink text-pearl" : "border-ink/15 text-ink/75 hover:border-ink/50"}`}>
              {category}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
        {visible.map((item, i) => (
          <li key={item.slug} className={`reveal min-w-0 ${i % 3 === 1 ? "lg:mt-16" : ""}`}>
            <Link href={`/portofolio/${item.slug}`} className="group block" data-cursor="Lihat">
              <Photo src={item.cover} alt={item.title} clip imgClassName="transition-transform duration-700 group-hover:scale-105" className="aspect-[4/5] rounded-[16px] sm:rounded-[20px]" sizes="(min-width: 1024px) 33vw, 50vw" />
              <h3 className="mt-4 text-xl leading-tight transition-colors group-hover:text-gold-deep sm:text-2xl">{item.title}</h3>
              <p className="mt-1 text-sm text-ink/60">{[item.location, item.dateLabel].filter(Boolean).join(", ")}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
