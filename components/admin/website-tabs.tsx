"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type WebsiteTab = { slug: string; label: string; badge?: number };

export function WebsiteTabs({ tabs }: { tabs: WebsiteTab[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Bagian website" className="no-scrollbar sticky top-14 z-20 -mx-4 mb-6 flex gap-1 overflow-x-auto border-b bg-pearl/95 px-4 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8">
      {tabs.map((tab) => {
        const active = pathname === `/website/${tab.slug}`;
        return (
          <Link key={tab.slug} href={`/website/${tab.slug}`} aria-current={active ? "page" : undefined}
            className={`relative flex min-h-12 shrink-0 items-center gap-2 px-4 text-sm font-semibold transition-colors ${active ? "text-gold-deep" : "text-slate-500 hover:text-slate-900"}`}>
            {tab.label}
            {tab.badge ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-ink">{tab.badge}</span> : null}
            {active && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" />}
          </Link>
        );
      })}
    </nav>
  );
}
