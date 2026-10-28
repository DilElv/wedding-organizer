import type { Metadata } from "next";
import { Quote } from "lucide-react";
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
        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <ul className="columns-1 gap-6 md:columns-2 lg:columns-3">
            {site.testimonials.map((item, i) => (
              <li key={item.id} className={`reveal mb-6 break-inside-avoid rounded-2xl p-8 ${i % 3 === 0 ? "bg-ink text-pearl" : i % 3 === 1 ? "bg-blush/70" : "border hairline bg-white"}`}>
                <Quote size={28} className={i % 3 === 0 ? "text-gold" : "text-gold-deep"} aria-hidden />
                <p className={`mt-4 text-pretty ${i % 3 === 0 ? "font-sdisplay text-2xl leading-snug" : "text-lg"}`}>{item.quote}</p>
                <div className="mt-6 flex items-center gap-3">
                  {item.photoUrl && (
                    <img src={item.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
                  )}
                  <p><span className="block font-semibold">{item.name}</span>{item.role && <span className="block text-sm opacity-65">{item.role}</span>}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {site.faqs.length > 0 && (
        <section className="bg-pearl-2 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[.8fr_1.2fr] lg:gap-20 lg:px-8">
            <div className="lg:sticky lg:top-28 lg:self-start"><SectionHead title="Pertanyaan yang sering diajukan" intro="Tidak menemukan jawabannya? Tanyakan langsung lewat WhatsApp." /></div>
            <Faq items={site.faqs} />
          </div>
        </section>
      )}

      {site.testimonials.length === 0 && site.faqs.length === 0 && <p className="px-5 py-24 text-center text-ink/60">Konten sedang disiapkan.</p>}
      <CtaBand site={site} source="testimoni" />
    </>
  );
}
