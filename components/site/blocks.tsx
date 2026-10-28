import Link from "next/link";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import type { SiteData } from "@/lib/javiera";
import { packageBenefits, whatsappLink } from "@/lib/javiera";
import { Divider, Sprig } from "./art";
import { LeadForm } from "./lead-form";

export type Site = SiteData;
export type PackageItem = SiteData["packages"][number];

export const wa = (site: Site, message?: string | null) => whatsappLink(site.whatsappNumber, message || site.whatsappMessage);

// Judul halaman dalam: pita gelap dengan ornamen, tinggi sedang, bukan hero.
export function PageHero({ title, intro, crumb }: { title: string; intro?: string | null; crumb: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-pearl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_85%_-10%,rgb(200_162_90/.22),transparent_60%)]" />
      <Sprig className="pointer-events-none absolute -right-4 top-0 hidden h-[130%] w-auto text-gold/25 lg:block" />
      <Sprig className="pointer-events-none absolute -left-10 bottom-[-30%] hidden h-[120%] w-auto -scale-x-100 text-gold/15 lg:block" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:py-24 lg:px-8">
        <nav aria-label="Jejak halaman" className="text-sm text-pearl/60">
          <Link href="/" className="inline-flex min-h-10 items-center hover:text-gold-soft">Beranda</Link> <span aria-hidden>/</span> <span className="text-gold-soft">{crumb}</span>
        </nav>
        <h1 className="rise mt-6 max-w-4xl text-balance text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.05]">{title}</h1>
        {intro && <p className="rise-2 mt-6 max-w-2xl text-pretty text-lg text-pearl/75">{intro}</p>}
        <Divider className="rise-3 mt-10 h-4 w-44 text-gold/70" />
      </div>
    </section>
  );
}

export function SectionHead({ title, intro, align = "left", dark = false }: { title: string; intro?: string | null; align?: "left" | "center"; dark?: boolean }) {
  return (
    <header className={`reveal max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <h2 className="text-balance text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.08]">{title}</h2>
      <Divider className={`mt-6 h-4 w-36 ${dark ? "text-gold/70" : "text-gold-deep/70"} ${align === "center" ? "mx-auto" : ""}`} />
      {intro && <p className={`mt-6 text-pretty text-lg ${dark ? "text-pearl/75" : "text-ink/70"}`}>{intro}</p>}
    </header>
  );
}

// Ajakan penutup: pita gelap dengan formulir singkat di sebelah kata-kata, dipasang di akhir halaman penting.
export function CtaBand({ site, source }: { site: Site; source: string }) {
  const link = wa(site);
  return (
    <section className="relative isolate overflow-hidden bg-ink text-pearl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_90%_at_10%_110%,rgb(200_162_90/.24),transparent_60%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:py-28 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-20 lg:px-8">
        <div className="reveal">
          <p className="font-sscript text-5xl leading-none text-gold sm:text-6xl">Mari bicara</p>
          <h2 className="mt-5 text-balance text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.08]">{site.ctaTitle || "Ceritakan hari impian Anda"}</h2>
          <p className="mt-5 max-w-md text-pretty text-lg text-pearl/75">{site.ctaSubtitle || "Konsultasi pertama tanpa biaya."}</p>
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-line mt-8 text-pearl">
              <MessageCircle size={18} aria-hidden /> Atau chat langsung
            </a>
          )}
        </div>
        <div className="reveal rounded-3xl border hairline bg-ink-2/70 p-6 sm:p-8">
          <LeadForm compact dark source={source} packages={site.packages.map((item) => item.title)} />
        </div>
      </div>
    </section>
  );
}

export function PackageCard({ site, item, featured }: { site: Site; item: PackageItem; featured: boolean }) {
  const benefits = packageBenefits(item.benefits);
  const link = wa(site, item.whatsappMessage || `Halo ${site.brandName}, saya tertarik dengan paket ${item.title}.`);
  return (
    <article className={`relative flex h-full flex-col rounded-3xl border p-7 sm:p-9 ${featured ? "border-gold bg-gradient-to-b from-ink-3 to-ink-2 text-pearl shadow-gold lg:-my-6 lg:py-14" : "hairline bg-ink-2/60 text-pearl"}`}>
      {(item.badge || featured) && <p className="absolute -top-3.5 left-7 rounded-full bg-gold px-4 py-1 text-sm font-semibold text-ink">{item.badge || "Paling dipilih"}</p>}
      <h3 className="text-3xl">{item.title}</h3>
      {item.description && <p className="mt-3 text-pretty text-pearl/70">{item.description}</p>}
      <p className="mt-7">
        {item.priceLabel && <span className="block text-sm text-pearl/60">{item.priceLabel}</span>}
        <span className="gold-text font-sdisplay text-[2.4rem] leading-tight sm:text-[2.8rem]">{item.price || "Hubungi kami"}</span>
      </p>
      <ul className="mt-7 flex-1 space-y-3 border-t hairline pt-7">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex gap-3 text-pearl/85"><Check size={18} className="mt-1 shrink-0 text-gold" aria-hidden />{benefit}</li>
        ))}
      </ul>
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className={`mt-9 ${featured ? "btn-gold" : "btn-line"} w-full`}>
          Pilih paket ini <ArrowRight size={17} aria-hidden />
        </a>
      ) : (
        <Link href="/kontak" className={`mt-9 ${featured ? "btn-gold" : "btn-line"} w-full`}>Pilih paket ini <ArrowRight size={17} aria-hidden /></Link>
      )}
    </article>
  );
}
