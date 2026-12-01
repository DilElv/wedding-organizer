import type { Metadata } from "next";
import { ExternalLink, MessageCircle } from "lucide-react";
import { JAVIERA_DEFAULTS, getSite, packageChoices, text } from "@/lib/javiera";
import { PageHero, wa } from "@/components/site/blocks";
import { LeadForm } from "@/components/site/lead-form";
import { mapsEmbedUrl, mapsOpenUrl } from "@/lib/maps";

export const metadata: Metadata = { title: "Kontak", description: "Hubungi Javiera Wedding untuk konsultasi gratis lewat WhatsApp atau formulir." };

export default async function ContactPage() {
  const site = await getSite();
  const link = wa(site);
  const embed = mapsEmbedUrl({ embed: site.mapsEmbedUrl, link: site.mapsUrl, address: site.officeAddress });
  const openMaps = mapsOpenUrl({ link: site.mapsUrl, address: site.officeAddress });
  const details = [
    site.officeAddress && { label: site.officeName || "Kantor", value: site.officeAddress },
    site.officeHours && { label: "Jam operasional", value: site.officeHours },
    site.email && { label: "Email", value: site.email, href: `mailto:${site.email}` },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero crumb="Kontak" title="Mari ngobrol tentang hari Anda" intro={text(site.contactIntro, JAVIERA_DEFAULTS.contactIntro)} />

      <section data-bg="pearl" className="wrap section grid gap-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-20">
        <div className="reveal">
          <LeadForm source="kontak" packages={packageChoices(site.packages)} />
        </div>

        <div className="reveal" style={{ ["--d" as string]: "120ms" }}>
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="on-dark group flex items-center gap-5 rounded-[24px] bg-ink p-6 text-pearl transition-colors hover:bg-ink-3 sm:p-7">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pearl text-ink"><MessageCircle size={22} aria-hidden /></span>
              <span className="min-w-0">
                <span className="display block text-2xl">Chat WhatsApp</span>
                <span className="block truncate text-pearl/65">Balasan tercepat, {site.whatsappNumber}</span>
              </span>
            </a>
          )}
          {details.length > 0 && (
            <dl className="mt-10 divide-y hairline border-y hairline">
              {details.map((item) => (
                <div key={item.label} className="grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <dt className="text-sm text-ink/55">{item.label}</dt>
                  <dd className="text-pretty">{item.href ? <a href={item.href} className="underline decoration-gold underline-offset-4">{item.value}</a> : item.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {openMaps && <a href={openMaps} target="_blank" rel="noopener noreferrer" className="link-line mt-6">Buka di Google Maps <ExternalLink size={14} aria-hidden /></a>}
          {site.socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {site.socials.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-5 text-sm transition-colors hover:border-ink">{s.platform}</a></li>)}
            </ul>
          )}
          {embed && (
            <div className="mt-10 overflow-hidden rounded-[20px] border hairline">
              <iframe src={embed} title={`Peta lokasi ${site.brandName}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="aspect-[4/3] w-full border-0 sm:aspect-[16/10]" />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
