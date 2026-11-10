import Link from "next/link";
import type { SiteData } from "@/lib/javiera";
import { whatsappLink } from "@/lib/javiera";

// Footer: nama merek besar sebagai penutup, lalu tiga kolom ringkas. Di HP menjadi dua kolom rapat.
export function SiteFooter({ site }: { site: SiteData }) {
  const wa = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  const menu = site.menu.filter((item) => item.isVisible && item.path !== "/portofolio");
  const [first, ...rest] = site.brandName.split(" ");
  return (
    <footer className="site-footer on-dark bg-ink text-pearl">
      <div data-footer-inner className="wrap pb-28 pt-16 sm:pb-10 sm:pt-24">
        <div className="grid gap-10 border-b border-gold/25 pb-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <img src={site.logoUrl || "/brand/logo-javiera.png"} alt="" className="mb-8 h-14 w-auto sm:h-16" />
            <p className="display text-[clamp(3.5rem,14vw,10rem)] leading-[.85] text-pearl">{first}</p>
            <p className="mt-3 text-pearl/60">{rest.join(" ") || "Wedding Organizer"}</p>
          </div>
          <div className="lg:justify-self-end lg:text-right">
            <p className="max-w-sm text-pretty text-pearl/70 lg:ml-auto">{site.tagline || "Menemani setiap pasangan merancang hari istimewa yang personal, tenang, dan berkesan."}</p>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-light mt-6">Mulai konsultasi</a>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-[1fr_1fr_1.3fr]">
          <nav aria-label="Peta situs">
            <p className="text-sm text-gold-soft">Jelajahi</p>
            <ul className="mt-3">
              {menu.map((item) => (
                <li key={item.id}><Link href={item.path} className="inline-flex min-h-10 items-center text-pearl/75 transition-colors hover:text-pearl">{item.label}</Link></li>
              ))}
            </ul>
          </nav>
          {site.socials.length > 0 && (
            <div>
              <p className="text-sm text-gold-soft">Ikuti kami</p>
              <ul className="mt-3">
                {site.socials.map((social) => (
                  <li key={social.id}><a href={social.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center text-pearl/75 transition-colors hover:text-pearl">{social.platform}</a></li>
                ))}
              </ul>
            </div>
          )}
          <div className="col-span-2 md:col-span-1">
            <p className="text-sm text-gold-soft">Kantor</p>
            <address className="mt-3 space-y-2 not-italic text-pearl/75">
              {site.officeAddress && <p className="text-pretty">{site.officeAddress}</p>}
              {site.officeHours && <p>{site.officeHours}</p>}
              {site.email && <p><a href={`mailto:${site.email}`} className="inline-flex min-h-10 items-center hover:text-pearl">{site.email}</a></p>}
              {site.mapsUrl && <p><a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-line text-pearl">Petunjuk arah</a></p>}
            </address>
          </div>
        </div>

        <p className="border-t border-white/10 pt-6 text-sm text-pearl/45">© {new Date().getFullYear()} {site.brandName}</p>
      </div>
    </footer>
  );
}
