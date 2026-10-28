"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type EventTab = { slug: string; label: string };

export function EventTabs({ eventId, tabs }: { eventId: string; tabs: EventTab[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Bagian proyek" className="no-scrollbar sticky top-14 z-20 -mx-4 mb-6 flex gap-1 overflow-x-auto border-b bg-pearl/95 px-4 backdrop-blur sm:-mx-6 sm:px-6 md:top-0 md:-mx-8 md:px-8">
      {tabs.map((tab) => {
        const href = tab.slug ? `/events/${eventId}/${tab.slug}` : `/events/${eventId}`;
        const on = tab.slug ? pathname === href || pathname.startsWith(`${href}/`) : pathname === href;
        return (
          <Link key={tab.slug || "ringkasan"} href={href} aria-current={on ? "page" : undefined}
            className={`relative flex min-h-12 shrink-0 items-center px-4 text-sm font-semibold transition-colors ${on ? "text-gold-deep" : "text-slate-500 hover:text-slate-900"}`}>
            {tab.label}
            {on && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" />}
          </Link>
        );
      })}
    </nav>
  );
}
