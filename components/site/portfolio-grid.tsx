"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
              className={`min-h-11 shrink-0 rounded-full border px-5 text-sm transition-colors ${active === category ? "border-gold bg-gold text-ink" : "hairline text-ink/75 hover:border-gold"}`}>
              {category}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item, i) => (
          <li key={item.slug} className={i % 3 === 1 ? "lg:mt-16" : ""}>
            <Link href={`/portofolio/${item.slug}`} className="group block">
              <div className="overflow-hidden">
                <Photo src={item.cover} alt={item.title} shape={i % 4 === 0 ? "arch" : "rect"} imgClassName="transition-transform duration-700 group-hover:scale-105" className={i % 4 === 0 ? "aspect-[4/5]" : i % 2 ? "aspect-[4/3]" : "aspect-[5/6]"} sizes="(min-width: 1024px) 33vw, 100vw" />
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl">{item.title}</h3>
                  <p className="mt-1 text-sm text-ink/60">{[item.location, item.dateLabel].filter(Boolean).join(", ")}</p>
                </div>
                <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold text-gold-deep transition-colors group-hover:bg-gold group-hover:text-ink"><ArrowUpRight size={18} aria-hidden /></span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
