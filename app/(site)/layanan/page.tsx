import type { Metadata } from "next";
import { Check, MessageCircle } from "lucide-react";
import { getSite } from "@/lib/javiera";
import { Photo } from "@/components/site/art";
import { CtaBand, PageHero, wa } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Layanan", description: "Layanan wedding organizer lengkap, dari perencanaan, dekorasi, hingga koordinasi hari pernikahan." };

export default async function ServicesPage() {
  const site = await getSite();
  return (
    <>
      <PageHero crumb="Layanan" title="Layanan yang menyentuh setiap detail" intro="Pilih satu layanan, atau serahkan seluruh persiapan pernikahan kepada tim kami." />

      <section data-bg="pearl" className="wrap section">
        {site.services.length === 0 && <p className="text-center text-ink/60">Daftar layanan sedang disiapkan.</p>}
        <div className="space-y-16 sm:space-y-28">
          {site.services.map((service, i) => {
            const link = wa(site, service.whatsappMessage || `Halo ${site.brandName}, saya ingin berkonsultasi tentang layanan ${service.title}.`);
            return (
              <article key={service.id} id={service.id} className="grid scroll-mt-28 items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-20">
                <Photo src={service.imageUrl} alt={service.title} clip parallax className={`aspect-[4/3] w-full rounded-[20px] md:aspect-[4/5] ${i % 2 ? "md:order-2" : ""}`} sizes="(min-width: 768px) 45vw, 100vw" />
                <div data-exit>
                  <h2 className="text-balance text-[clamp(2rem,4vw,3.2rem)] leading-[1.06]">{service.title}</h2>
                  <p className="reveal mt-5 max-w-xl text-pretty text-lg text-ink/70">{service.description}</p>
                  {service.features.length > 0 && (
                    <ul className="reveal mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex gap-3 text-ink/80"><Check size={18} className="mt-1 shrink-0 text-gold-deep" aria-hidden />{feature}</li>
                      ))}
                    </ul>
                  )}
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" data-magnetic className="reveal btn-solid mt-9 w-full sm:w-auto">
                      <MessageCircle size={18} aria-hidden /> {service.ctaLabel || "Tanya layanan ini"}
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
