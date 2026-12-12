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

      <section data-bg="pearl" className="wrap section grid gap-12 md:grid-cols-[.9fr_1.1fr] md:gap-16 lg:gap-24">
        <div className="md:sticky md:top-28 md:self-start">
          <Photo src={site.aboutImage} alt={`Tim ${site.brandName}`} shape="arch" clip parallax className="mx-auto aspect-[4/5] w-full max-w-md" />
        </div>
        <div className="reveal space-y-6 text-pretty text-lg leading-relaxed text-ink/75" style={{ ["--d" as string]: "120ms" }}>
          {paragraphs.map((paragraph, i) => (
            <p key={i} data-words={i === 0 || undefined} className={i === 0 ? "display text-[clamp(1.5rem,2.8vw,2.1rem)] leading-snug text-ink" : ""}>{paragraph}</p>
          ))}
        </div>
      </section>

      {stats.length > 0 && (
        <section data-bg="soft" className="surface-soft py-16 sm:py-24">
          <dl className="wrap grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
            {stats.map((stat) => (
              <div key={stat.label} className="reveal flex flex-col-reverse border-l border-gold pl-5">
                <dt className="mt-2 text-sm text-ink/60 sm:text-base">{stat.label}</dt>
                <dd className="display text-[clamp(2.4rem,7vw,4rem)] leading-[1.05]" data-count={stat.value}>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {site.values.length > 0 && (
        <section data-bg="pearl" className="wrap section">
          <SectionHead title="Cara kami bekerja" intro="Nilai yang kami pegang di setiap pernikahan, sebesar apa pun acaranya." />
          <ul className="mt-10 grid gap-x-16 sm:mt-14 md:grid-cols-2">
            {site.values.map((value, i) => (
              <li key={value.id} className="reveal border-t hairline py-7" style={{ ["--d" as string]: `${(i % 2) * 90}ms` }}>
                <h3 className="text-2xl sm:text-3xl">{value.title}</h3>
                <p className="mt-3 max-w-md text-pretty text-ink/70">{value.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {site.team.length > 0 && (
        <section data-bg="soft" className="section surface-soft">
          <div className="wrap">
            <SectionHead title="Tim di balik hari Anda" intro="Orang-orang yang akan menemani Anda dari konsultasi pertama sampai acara selesai." />
            <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:mt-14 md:grid-cols-3 lg:grid-cols-4">
              {site.team.map((member, i) => (
                <li key={member.id} className="reveal min-w-0" style={{ ["--d" as string]: `${(i % 4) * 80}ms` }}>
                  <div className="aspect-[4/5] overflow-hidden rounded-[22px] bg-pearl-2">
                    {member.photoUrl
                      ? <img src={member.photoUrl} alt={member.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      : <span className="display grid h-full w-full place-items-center text-5xl text-ink/30">{member.name.charAt(0)}</span>}
                  </div>
                  <h3 className="mt-4 text-xl leading-tight sm:text-2xl">{member.name}</h3>
                  {member.role && <p className="mt-1 text-sm text-ink/60">{member.role}</p>}
                  {member.bio && <p className="mt-2 text-pretty text-[15px] text-ink/70">{member.bio}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand site={site} source="tentang" />
    </>
  );
}
