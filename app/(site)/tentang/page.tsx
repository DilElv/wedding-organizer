import type { Metadata } from "next";
import { JAVIERA_DEFAULTS, getSite, parseStats, text } from "@/lib/javiera";
import { Photo } from "@/components/site/art";
import { CtaBand, PageHero, SectionHead } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Tentang Kami", description: "Kenali tim, cara kerja, dan nilai yang memandu setiap pernikahan yang kami tangani." };

export default async function AboutPage() {
  const site = await getSite();
  const stats = parseStats(site.stats);
  const paragraphs = (site.aboutStory || site.aboutDescription || JAVIERA_DEFAULTS.aboutDescription).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <PageHero crumb="Tentang Kami" title={text(site.aboutTitle, JAVIERA_DEFAULTS.aboutTitle)} intro={site.tagline} />

      <section className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:py-28 lg:grid-cols-[.9fr_1.1fr] lg:gap-24 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Photo src={site.aboutImage} alt={`Tim ${site.brandName}`} shape="arch" className="mx-auto aspect-[4/5] max-w-md" />
        </div>
        <div className="space-y-6 text-pretty text-lg leading-relaxed text-ink/80">
          {paragraphs.map((paragraph, i) => (
            <p key={i} className={i === 0 ? "font-sdisplay text-[clamp(1.4rem,2.6vw,2rem)] leading-snug text-ink" : ""}>{paragraph}</p>
          ))}
        </div>
      </section>

      {stats.length > 0 && (
        <section className="bg-ink py-16 text-pearl sm:py-20">
          <dl className="mx-auto grid max-w-7xl grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-10 px-5 lg:px-8">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse border-l-2 border-gold pl-6">
                <dt className="mt-2 text-pearl/70">{stat.label}</dt>
                <dd className="gold-text font-sdisplay text-5xl leading-none sm:text-6xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {site.values.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <SectionHead title="Cara kami bekerja" intro="Nilai yang kami pegang di setiap pernikahan, sebesar apa pun acaranya." />
          <ol className="mt-16 grid gap-x-16 gap-y-2 md:grid-cols-2">
            {site.values.map((value, i) => (
              <li key={value.id} className={`reveal border-t hairline py-8 ${i % 2 ? "md:mt-14" : ""}`}>
                <span className="font-sdisplay text-5xl text-gold/70">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-2xl sm:text-3xl">{value.title}</h3>
                <p className="mt-3 max-w-md text-pretty text-ink/70">{value.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <CtaBand site={site} source="tentang" />
    </>
  );
}
