import Link from "next/link";
import { MapPin, Mail, Clock, MessageCircle } from "lucide-react";
import type { SiteData } from "@/lib/javiera";
import { whatsappLink } from "@/lib/javiera";
import { mapsOpenUrl } from "@/lib/maps";

// Footer: nama merek sebagai penutup, lalu kolom ringkas.
// HP: satu kolom. Tablet: dua kolom. Desktop: empat kolom (merek, menu, sosial, kantor).
export function SiteFooter({ site }: { site: SiteData }) {
  const wa = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  const directions = mapsOpenUrl({ link: site.mapsUrl, address: site.officeAddress });
  const menu = site.menu.filter((item) => item.isVisible && item.path !== "/portofolio");
  const [first, ...rest] = site.brandName.split(" ");
  return (
    <footer className="site-footer on-dark bg-ink text-pearl">
      <div data-footer-inner className="wrap pb-28 pt-16 sm:pb-10 sm:pt-20 lg:pt-24">
        <div className="grid gap-8 border-b border-gold/25 pb-10 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-10 md:pb-12">
          <div className="min-w-0">
            <img src={site.logoUrl || "/brand/logo-javiera.png"} alt="" className="mb-6 h-12 w-auto sm:mb-8 sm:h-16" />
            <p className="display break-words text-[clamp(2.75rem,11vw,8rem)] leading-[1.02] text-pearl">{first}</p>
            <p className="mt-2 text-pearl/60">{rest.join(" ") || "Wedding Organizer"}</p>
          </div>
          <div className="min-w-0 md:justify-self-end md:text-right">
            <p className="max-w-sm text-pretty text-pearl/70 md:ml-auto">{site.tagline || "Menemani setiap pasangan merancang hari istimewa yang personal, tenang, dan berkesan."}</p>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-light mt-6 w-full sm:w-auto"><MessageCircle size={18} aria-hidden /> Mulai konsultasi</a>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 py-10 sm:grid-cols-2 md:py-12 lg:grid-cols-[1fr_1fr_1.4fr]">
          <nav aria-label="Peta situs" className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[.14em] text-gold-soft">Jelajahi</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-1">
              {menu.map((item) => (
                <li key={item.id}><Link href={item.path} className="inline-flex min-h-11 items-center text-pearl/75 transition-colors hover:text-pearl">{item.label}</Link></li>
              ))}
            </ul>
          </nav>
          {site.socials.length > 0 && (
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-[.14em] text-gold-soft">Ikuti kami</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-1">
                {site.socials.map((social) => (
                  <li key={social.id}><a href={social.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-pearl/75 transition-colors hover:text-pearl">{social.platform}</a></li>
                ))}
              </ul>
            </div>
          )}
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <p className="text-sm font-semibold uppercase tracking-[.14em] text-gold-soft">Kantor</p>
            <address className="mt-3 space-y-3 not-italic text-pearl/75">
              {site.officeAddress && <p className="flex gap-3 text-pretty"><MapPin size={18} className="mt-1 shrink-0 text-gold-soft" aria-hidden /><span className="min-w-0 break-words">{site.officeAddress}</span></p>}
              {site.officeHours && <p className="flex gap-3"><Clock size={18} className="mt-1 shrink-0 text-gold-soft" aria-hidden /><span>{site.officeHours}</span></p>}
              {site.email && <p className="flex gap-3"><Mail size={18} className="mt-3 shrink-0 text-gold-soft" aria-hidden /><a href={`mailto:${site.email}`} className="inline-flex min-h-11 min-w-0 items-center break-all hover:text-pearl">{site.email}</a></p>}
              {directions && <p><a href={directions} target="_blank" rel="noopener noreferrer" className="link-line text-pearl">Petunjuk arah di Google Maps</a></p>}
            </address>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-pearl/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.brandName} · Platform oleh <a href="https://bikinsaas.com" target="_blank" rel="noopener" className="underline-offset-2 hover:text-pearl/80 hover:underline">bikinsaas.com</a></p>
          <a href="https://bikinsaas.com" target="_blank" rel="noopener" className="text-xs text-pearl/35 transition hover:text-pearl/70">Made with bikinsaas.com</a>
        </div>
      </div>
    </footer>
  );
}
