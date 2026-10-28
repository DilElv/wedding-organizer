import type { Metadata } from "next";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { getSite } from "@/lib/javiera";
import { Photo } from "@/components/site/art";
import { CtaBand, PageHero, wa } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Layanan", description: "Layanan wedding organizer lengkap, dari perencanaan, dekorasi, hingga koordinasi hari pernikahan." };

export default async function ServicesPage() {
  const site = await getSite();
  return (
    <>
      <PageHero crumb="Layanan" title="Layanan yang menyentuh setiap detail" intro="Pilih satu layanan, atau serahkan seluruh persiapan pernikahan kepada tim kami." />

      <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
        {site.services.length === 0 && <p className="text-center text-ink/60">Daftar layanan sedang disiapkan.</p>}
        <div className="space-y-24 sm:space-y-32">
          {site.services.map((service, i) => {
            const link = wa(site, service.whatsappMessage || `Halo ${site.brandName}, saya ingin berkonsultasi tentang layanan ${service.title}.`);
            return (
              <article key={service.id} id={service.id} className="reveal grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <Photo src={service.imageUrl} alt={service.title} shape={i % 2 ? "rect" : "arch"} className={`aspect-[4/5] w-full max-w-lg ${i % 2 ? "lg:order-2 lg:justify-self-end" : ""}`} sizes="(min-width: 1024px) 40vw, 100vw" />
                <div>
                  <p className="font-sdisplay text-5xl text-gold/70">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-2 text-balance text-[clamp(2rem,4vw,3.2rem)] leading-[1.1]">{service.title}</h2>
                  <p className="mt-5 max-w-xl text-pretty text-lg text-ink/75">{service.description}</p>
                  {service.features.length > 0 && (
                    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex gap-3 text-ink/80"><Check size={18} className="mt-1 shrink-0 text-gold-deep" aria-hidden />{feature}</li>
                      ))}
                    </ul>
                  )}
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold mt-9">
                      <MessageCircle size={18} aria-hidden /> {service.ctaLabel || "Konsultasikan layanan"} <ArrowRight size={17} aria-hidden />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CtaBand site={site} source="layanan" />
    </>
  );
}
