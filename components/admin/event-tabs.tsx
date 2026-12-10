"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type EventTab = { slug: string; label: string };

export function EventTabs({ eventId, tabs }: { eventId: string; tabs: EventTab[] }) {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const container = nav.current;
    const current = container?.querySelector<HTMLElement>('[aria-current="page"]');
    if (container && current) container.scrollTo({ left: Math.max(0, current.offsetLeft - (container.clientWidth - current.offsetWidth) / 2), behavior: "instant" });
  }, [pathname]);
  return (
    <nav ref={nav} aria-label="Bagian proyek" className="no-scrollbar sticky top-14 z-20 mb-6 flex w-full min-w-0 max-w-full gap-1 overflow-x-auto overscroll-x-contain border-b bg-pearl/95 backdrop-blur lg:top-0">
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
