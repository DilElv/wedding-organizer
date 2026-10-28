"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";

type Item = { label: string; path: string };

const isActive = (pathname: string, path: string) => (path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`));

export function SiteNav({ items, brandFirst, brandRest, logoUrl, whatsapp }: { items: Item[]; brandFirst: string; brandRest: string; logoUrl: string | null; whatsapp: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  const brand = (
    <Link href="/" className="flex items-center gap-3" aria-label={`${brandFirst} ${brandRest}, ke beranda`}>
      {logoUrl ? (
        <img src={logoUrl} alt="" className="h-9 w-auto" />
      ) : (
        <span className="grid h-9 w-9 place-items-center rounded-full border border-gold font-sdisplay text-lg leading-none text-gold" aria-hidden>{brandFirst.charAt(0)}</span>
      )}
      <span className="leading-none">
        <span className="block font-sscript text-[1.65rem] text-gold-soft">{brandFirst}</span>
        <span className="block text-[11px] text-pearl/70">{brandRest}</span>
      </span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b hairline bg-ink/90 text-pearl backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:h-[72px] lg:px-8">
        {brand}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 xl:flex">
          {items.map((item) => (
            <Link key={item.path} href={item.path} aria-current={isActive(pathname, item.path) ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-sm transition-colors hover:text-gold-soft ${isActive(pathname, item.path) ? "text-gold" : "text-pearl/80"}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold max-sm:!hidden !min-h-11 !px-5 !py-2 text-sm">
              <MessageCircle size={16} aria-hidden /> Konsultasi Gratis
            </a>
          )}
          <button type="button" onClick={() => setOpen(true)} aria-label="Buka menu" aria-expanded={open} aria-controls="menu-mobile"
            className="grid h-11 w-11 place-items-center rounded-full border hairline xl:hidden">
            <Menu size={20} aria-hidden />
          </button>
        </div>
      </div>

      <div id="menu-mobile" role="dialog" aria-modal="true" aria-label="Menu" hidden={!open}
        className="fixed inset-0 z-[60] flex flex-col bg-ink px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-pearl data-[open=false]:hidden xl:hidden" data-open={open}>
        <div className="flex h-12 items-center justify-between">
          {brand}
          <button type="button" onClick={() => setOpen(false)} aria-label="Tutup menu" className="grid h-11 w-11 place-items-center rounded-full border hairline"><X size={20} aria-hidden /></button>
        </div>
        <nav aria-label="Navigasi mobile" className="mt-8 flex flex-1 flex-col overflow-y-auto">
          {items.map((item, index) => (
            <Link key={item.path} href={item.path} onClick={() => setOpen(false)} aria-current={isActive(pathname, item.path) ? "page" : undefined}
              className={`flex min-h-14 items-baseline gap-4 border-b hairline py-3 font-sdisplay text-[1.7rem] leading-tight ${isActive(pathname, item.path) ? "text-gold" : "text-pearl"}`}>
              <span className="w-6 font-sbody text-xs text-gold/70">{String(index + 1).padStart(2, "0")}</span>
              {item.label}
            </Link>
          ))}
        </nav>
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold mt-5 w-full">
            <MessageCircle size={18} aria-hidden /> Konsultasi via WhatsApp
          </a>
        )}
      </div>
    </header>
  );
}
