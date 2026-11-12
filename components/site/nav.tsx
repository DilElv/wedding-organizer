"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";

type Item = { label: string; path: string };

const isActive = (pathname: string, path: string) => (path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`));

// Nav melayang ala liquid glass: pil kaca di atas konten. Bersembunyi saat menggulir turun, muncul lagi saat naik.
export function SiteNav({ items, brandFirst, brandRest, logoUrl, whatsapp }: { items: Item[]; brandFirst: string; brandRest: string; logoUrl: string | null; whatsapp: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last.current;
      if (Math.abs(delta) > 6) setHidden(delta > 0 && y > 140);
      last.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("lenis-stopped", open);
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; root.classList.remove("lenis-stopped"); };
  }, [open]);

  const brand = (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2.5" aria-label={`${brandFirst} ${brandRest}, ke beranda`}>
      {logoUrl && <img src={logoUrl} alt="" className="h-7 w-auto sm:h-8" />}
      <span className="leading-none">
        <span className="display block text-[1.15rem] leading-[1.15]">{brandFirst}</span>
        <span className="mt-0.5 block text-[11px] font-medium tracking-[.12em] text-ink/55">{brandRest}</span>
      </span>
    </Link>
  );

  return (
    <>
      <header className={`fixed inset-x-0 top-3 z-50 px-3 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] sm:top-5 ${hidden && !open ? "-translate-y-[140%]" : ""}`}>
        <div className="glass relative mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 rounded-full pl-5 pr-2 text-ink sm:h-16 sm:pl-6">
          {brand}
          <nav aria-label="Navigasi utama" className="relative hidden items-center gap-1 xl:flex">
            {items.map((item) => {
              const active = isActive(pathname, item.path);
              return (
                <Link key={item.path} href={item.path} aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${active ? "bg-ink text-pearl" : "text-ink/70 hover:bg-white/70 hover:text-ink"}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button type="button" onClick={() => setOpen(true)} aria-label="Buka menu" aria-expanded={open} aria-controls="menu-mobile"
            className="relative grid h-11 w-11 place-items-center rounded-full bg-ink text-pearl xl:hidden">
            <Menu size={20} aria-hidden />
          </button>
        </div>
      </header>

      <div id="menu-mobile" role="dialog" aria-modal="true" aria-label="Menu"
        className={`${open ? "menu-open flex" : "hidden"} fixed inset-0 z-[60] flex-col bg-pearl/85 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink backdrop-blur-2xl xl:hidden`}>
        <div className="flex h-[4.75rem] items-center justify-between pl-2">
          {brand}
          <button type="button" onClick={() => setOpen(false)} aria-label="Tutup menu" className="grid h-11 w-11 place-items-center rounded-full bg-ink text-pearl"><X size={20} aria-hidden /></button>
        </div>
        <nav aria-label="Navigasi mobile" className="mt-6 flex flex-1 flex-col overflow-y-auto" data-lenis-prevent>
          {items.map((item, i) => (
            <Link key={item.path} href={item.path} onClick={() => setOpen(false)} aria-current={isActive(pathname, item.path) ? "page" : undefined} style={{ ["--i" as string]: i }}
              className={`menu-link display flex min-h-14 items-center border-b hairline text-[2rem] leading-tight ${isActive(pathname, item.path) ? "text-gold-deep" : ""}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-solid mt-5 w-full">
            <MessageCircle size={18} aria-hidden /> Konsultasi via WhatsApp
          </a>
        )}
      </div>
    </>
  );
}
