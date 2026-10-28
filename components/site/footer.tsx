import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import type { SiteData } from "@/lib/javiera";
import { whatsappLink } from "@/lib/javiera";
import { Divider } from "./art";

export function SiteFooter({ site }: { site: SiteData }) {
  const wa = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  const menu = site.menu.filter((item) => item.isVisible);
  const [first, ...rest] = site.brandName.split(" ");
  return (
    <footer className="bg-ink text-pearl">
      <div className="mx-auto max-w-7xl px-5 pb-28 pt-20 sm:pb-12 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_.7fr_1fr]">
          <div>
            <p className="font-sscript text-6xl leading-none text-gold sm:text-7xl">{first}</p>
            <p className="mt-1 text-sm text-pearl/70">{rest.join(" ") || "Wedding Organizer"}</p>
            <Divider className="mt-8 h-4 w-48 text-gold/60" />
            <p className="mt-6 max-w-sm text-pretty text-pearl/75">{site.tagline || "Menemani setiap pasangan merancang hari istimewa yang personal, tenang, dan tak terlupakan."}</p>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold mt-8">
                <MessageCircle size={18} aria-hidden /> Chat WhatsApp
              </a>
            )}
          </div>
          <nav aria-label="Peta situs">
            <p className="text-sm text-gold">Jelajahi</p>
            <ul className="mt-4 space-y-1">
              {menu.map((item) => (
                <li key={item.id}><Link href={item.path} className="inline-flex min-h-10 items-center text-pearl/80 transition-colors hover:text-gold-soft">{item.label}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="text-sm text-gold">Hubungi kami</p>
            <ul className="mt-4 space-y-4 text-pearl/80">
              {site.officeAddress && <li className="flex gap-3"><MapPin size={18} className="mt-1 shrink-0 text-gold" aria-hidden />{site.officeAddress}</li>}
              {site.officeHours && <li className="flex gap-3"><Clock size={18} className="mt-1 shrink-0 text-gold" aria-hidden />{site.officeHours}</li>}
              {site.email && <li className="flex gap-3"><Mail size={18} className="mt-1 shrink-0 text-gold" aria-hidden /><a href={`mailto:${site.email}`} className="inline-flex min-h-10 items-center hover:text-gold-soft">{site.email}</a></li>}
            </ul>
            {site.socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {site.socials.map((social) => (
                  <li key={social.id}>
                    <a href={social.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full border hairline px-4 text-sm text-pearl/85 transition-colors hover:border-gold hover:text-gold-soft">{social.platform}</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="mt-16 flex flex-col justify-between gap-2 border-t hairline pt-6 text-sm text-pearl/55 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.brandName}. Seluruh hak cipta dilindungi.</p>
          <p>Dibuat dengan cinta untuk hari istimewa Anda.</p>
        </div>
      </div>
    </footer>
  );
}
