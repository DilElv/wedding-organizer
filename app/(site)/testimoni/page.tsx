import type { Metadata } from "next";
import { getSite } from "@/lib/javiera";
import { CtaBand, PageHero, SectionHead } from "@/components/site/blocks";
import { Faq } from "@/components/site/faq";

export const metadata: Metadata = { title: "Testimoni & FAQ", description: "Cerita pasangan yang telah bekerja sama dengan kami dan jawaban atas pertanyaan yang sering diajukan." };

export default async function TestimonialsPage() {
  const site = await getSite();
  return (
    <>
      <PageHero crumb="Testimoni & FAQ" title="Kata mereka, dan jawaban untuk Anda" intro="Cerita dari pasangan yang pernah kami dampingi, serta pertanyaan yang paling sering diajukan." />

      {site.testimonials.length > 0 && (
        <section data-bg="pearl" className="wrap section">
          <ul className="columns-1 gap-5 md:columns-2 lg:columns-3">
            {site.testimonials.map((item, i) => (
              <li key={item.id} className={`reveal mb-5 break-inside-avoid rounded-[20px] p-6 sm:p-8 ${i === 0 ? "on-dark bg-ink text-pearl" : "bg-white"}`}>
                <p className={`text-pretty ${i === 0 ? "display text-2xl leading-snug" : "text-[17px] text-ink/80"}`}>“{item.quote}”</p>
                <div className="mt-6 flex items-center gap-3">
                  {item.photoUrl && (
                    <img src={item.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
                  )}
                  <p><span className="block font-medium">{item.name}</span>{item.role && <span className="block text-sm opacity-65">{item.role}</span>}</p>
                </div>
                {item.images.length > 0 && (
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {item.images.slice(0, 6).map((src) => <img key={src} src={src} alt={`Momen ${item.name}`} loading="lazy" decoding="async" className="aspect-square w-full rounded-xl object-cover" />)}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {site.faqs.length > 0 && (
        <section data-bg="soft" className="section surface-soft">
          <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start"><SectionHead title="Pertanyaan yang sering diajukan" intro="Tidak menemukan jawabannya? Tanyakan langsung lewat WhatsApp." /></div>
            <Faq items={site.faqs} />
          </div>
        </section>
      )}

      {site.testimonials.length === 0 && site.faqs.length === 0 && <p className="px-5 py-24 text-center text-ink/60">Konten sedang disiapkan.</p>}
      <CtaBand site={site} source="testimoni" />
    </>
  );
}
