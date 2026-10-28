import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle } from "lucide-react";
import { JAVIERA_DEFAULTS, getSite, text } from "@/lib/javiera";
import { PageHero, wa } from "@/components/site/blocks";
import { LeadForm } from "@/components/site/lead-form";

export const metadata: Metadata = { title: "Kontak", description: "Hubungi Javiera Wedding untuk konsultasi gratis lewat WhatsApp atau formulir." };

export default async function ContactPage() {
  const site = await getSite();
  const link = wa(site);
  const embed = site.mapsEmbedUrl && /^https:\/\//.test(site.mapsEmbedUrl) ? site.mapsEmbedUrl : null;
  return (
    <>
      <PageHero crumb="Kontak" title="Mari ngobrol tentang hari Anda" intro={text(site.contactIntro, JAVIERA_DEFAULTS.contactIntro)} />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:px-8">
        <div className="order-2 lg:order-1">
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp"
              className="group flex items-center gap-5 rounded-3xl bg-ink p-6 text-pearl shadow-gold transition-transform hover:-translate-y-1 sm:p-8">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold text-ink"><MessageCircle size={26} aria-hidden /></span>
              <span>
                <span className="block font-sdisplay text-2xl sm:text-3xl">Chat WhatsApp</span>
                <span className="block text-pearl/70">Respon tercepat. {site.whatsappNumber}</span>
              </span>
            </a>
          )}
          <ul className="mt-10 space-y-6">
            {site.officeAddress && (
              <li className="flex gap-4"><MapPin className="mt-1 shrink-0 text-gold-deep" aria-hidden />
                <div><p className="font-semibold">{site.officeName || "Kantor"}</p><p className="text-ink/70">{site.officeAddress}</p>
                  {site.mapsUrl && <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-gold-deep underline underline-offset-4">Buka di Google Maps <ExternalLink size={14} aria-hidden /></a>}
                </div>
              </li>
            )}
            {site.officeHours && <li className="flex gap-4"><Clock className="mt-1 shrink-0 text-gold-deep" aria-hidden /><div><p className="font-semibold">Jam operasional</p><p className="text-ink/70">{site.officeHours}</p></div></li>}
            {site.email && <li className="flex gap-4"><Mail className="mt-1 shrink-0 text-gold-deep" aria-hidden /><div><p className="font-semibold">Email</p><a href={`mailto:${site.email}`} className="inline-flex min-h-10 items-center text-ink/70 underline underline-offset-4">{site.email}</a></div></li>}
          </ul>
          {site.socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {site.socials.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-gold px-5 text-sm hover:bg-gold">{s.platform}</a></li>)}
            </ul>
          )}
          {embed && (
            <div className="mt-10 overflow-hidden rounded-2xl border hairline">
              <iframe src={embed} title={`Peta lokasi ${site.brandName}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full border-0" />
            </div>
          )}
        </div>
        <div className="order-1 rounded-3xl border hairline bg-white p-6 shadow-soft sm:p-10 lg:order-2">
          <h2 className="text-3xl sm:text-4xl">Minta konsultasi gratis</h2>
          <p className="mb-8 mt-3 text-ink/65">Kami membalas lewat WhatsApp pada jam kerja.</p>
          <LeadForm source="kontak" packages={site.packages.map((p) => p.title)} />
        </div>
      </section>
    </>
  );
}
