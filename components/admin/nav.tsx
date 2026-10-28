"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarHeart, LayoutDashboard, LayoutTemplate, QrCode, UserCog, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = { dashboard: LayoutDashboard, events: CalendarHeart, website: LayoutTemplate, staff: UserCog, checkin: QrCode };

export type NavItem = { href: string; label: string; icon: keyof typeof icons };

const active = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="mt-8 flex flex-col gap-1">
      {items.map((item) => {
        const Icon = icons[item.icon];
        const on = active(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${on ? "bg-gold/15 text-gold-soft" : "text-pearl/70 hover:bg-white/5 hover:text-pearl"}`}>
            <Icon size={19} aria-hidden className={on ? "text-gold" : ""} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map((item) => {
        const Icon = icons[item.icon];
        const on = active(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined}
            className={`relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium ${on ? "text-gold-soft" : "text-pearl/60"}`}>
            {on && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-gold" />}
            <Icon size={21} aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
