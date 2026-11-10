import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { JAVIERA_DEFAULTS, getSite, parseStats, parseSteps, text } from "@/lib/javiera";
import { Photo } from "@/components/site/art";
import { CtaBand, PackageCard, SectionHead, wa } from "@/components/site/blocks";

export default async function HomePage() {
  const site = await getSite();
  const stats = parseStats(site.stats);
  const steps = parseSteps(site.processSteps);
  const link = wa(site);
  const projects = site.portfolio.filter((p) => p.isFeatured).concat(site.portfolio.filter((p) => !p.isFeatured)).slice(0, 3);
  const packages = site.packages.slice(0, 3);
  const highlight = packages.findIndex((p) => p.isHighlighted);
  const quotes = site.testimonials;
  const lead = quotes.find((q) => q.isFeatured) ?? quotes[0];
  const restQuotes = quotes.filter((q) => q.id !== lead?.id);
  // Marquee butuh cukup banyak kartu agar barisnya tidak terputus.
  const loop = restQuotes.length ? Array.from({ length: Math.max(2, Math.ceil(6 / restQuotes.length)) }, () => restQuotes).flat() : [];

  const organization = {
    "@context": "https://schema.org", "@type": "ProfessionalService", name: site.brandName,
    description: text(site.seoDescription, JAVIERA_DEFAULTS.seoDescription), url: process.env.NEXT_PUBLIC_APP_URL,
    telephone: site.whatsappNumber || undefined, email: site.email || undefined, image: site.ogImage || site.heroImage || undefined,
    address: site.officeAddress ? { "@type": "PostalAddress", streetAddress: site.officeAddress, addressCountry: "ID" } : undefined,
    sameAs: site.socials.map((s) => s.url),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />

      {/* Hero: judul masuk per baris, lalu foto lengkung yang melebar penuh saat digulir. */}
      <section data-bg="pearl">
        <div data-hero-copy className="wrap pb-10 pt-32 text-center sm:pb-14 sm:pt-40 lg:pt-44">
          <h1 className="rise mx-auto max-w-5xl text-balance text-[clamp(2.7rem,8vw,7.2rem)] leading-[.95]">{text(site.heroTitle, JAVIERA_DEFAULTS.heroTitle)}</h1>
          <p className="reveal mx-auto mt-7 max-w-xl text-pretty text-lg text-ink/60 sm:text-xl">{text(site.heroSubtitle, JAVIERA_DEFAULTS.heroSubtitle)}</p>
          <div className="reveal mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ ["--d" as string]: "120ms" }}>
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" data-magnetic className="btn-solid w-full sm:w-auto"><MessageCircle size={18} aria-hidden /> {text(site.heroCtaLabel, "Konsultasi gratis")}</a>
            ) : (
              <Link href="/kontak" data-magnetic className="btn-solid w-full sm:w-auto">{text(site.heroCtaLabel, "Konsultasi gratis")}</Link>
            )}
            <Link href="/portofolio" data-magnetic className="btn-ghost w-full sm:w-auto">{text(site.heroSecondaryLabel, "Lihat portofolio")}</Link>
          </div>
        </div>
        <div data-hero className="hero-arch relative h-[80svh] min-h-[26rem] overflow-hidden sm:h-[92svh]">
          {site.heroMobileImage && site.heroImage ? (
            <picture>
              <source media="(max-width: 767px)" srcSet={site.heroMobileImage} />
              <img src={site.heroImage} alt={`Pasangan pengantin bersama ${site.brandName}`} fetchPriority="high" className="h-full w-full object-cover" />
            </picture>
          ) : (
            <Photo src={site.heroImage || site.heroMobileImage} alt={`Pasangan pengantin bersama ${site.brandName}`} priority className="h-full w-full" sizes="100vw" />
          )}
        </div>
      </section>

      {/* Pernyataan besar yang terisi kata demi kata saat digulir. */}
      <section data-bg="pearl" className="wrap section">
        <div data-exit>
          <p className="max-w-5xl text-pretty text-[clamp(1.75rem,4.4vw,3.75rem)] font-bold leading-[1.12] tracking-[-.035em]" data-words>
            {text(site.aboutDescription, JAVIERA_DEFAULTS.aboutDescription)}
          </p>
          <div className="mt-14 grid gap-10 sm:mt-20 lg:grid-cols-[1fr_auto] lg:items-end">
            {stats.length > 0 && (
              <dl className="grid grid-cols-3 gap-4 sm:gap-10">
                {stats.slice(0, 3).map((stat, i) => (
                  <div key={stat.label} className="reveal flex min-w-0 flex-col-reverse border-t border-gold/50 pt-5" style={{ ["--d" as string]: `${i * 100}ms` }}>
                    <dt className="mt-2 text-sm leading-snug text-ink/55">{stat.label}</dt>
                    <dd className="display text-[clamp(2.2rem,6.5vw,4.5rem)] leading-none">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Link href="/tentang" data-magnetic className="reveal btn-ghost self-start lg:self-end">Kenali tim kami</Link>
          </div>
        </div>
      </section>

      {/* Layanan: di layar lebar bagian dipin dan kartu berjalan horizontal; di HP digeser jari. */}
      {site.services.length > 0 && (
        <section data-bg="soft" className="surface-soft overflow-hidden">
          {/* Pin di elemen dalam: pembungkus pin GSAP tidak boleh mengapit node yang dilepas React saat pindah halaman. */}
          <div data-hpin className="py-[4.5rem] md:py-28 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-20">
          <div className="wrap flex flex-wrap items-end justify-between gap-6">
            <SectionHead title={text(site.servicesTitle, "Satu tim untuk seluruh persiapan")} intro={text(site.servicesIntro, "Pilih satu layanan, atau serahkan semuanya kepada kami.")} />
            <Link href="/layanan" className="link-line reveal">Semua layanan</Link>
          </div>
          <div className="wrap mt-10 sm:mt-14">
            <ul data-htrack className="rail lg:mx-0 lg:gap-8 lg:overflow-visible lg:px-0">
              {site.services.map((service, i) => (
                <li key={service.id} className="reveal w-[78%] sm:w-[46%] lg:w-[26rem]" style={{ ["--d" as string]: `${(i % 3) * 90}ms` }}>
                  <Link href={`/layanan#${service.id}`} className="group block" data-cursor="Lihat">
                    <Photo src={service.imageUrl} alt={service.title} className="aspect-[4/5] rounded-[24px]" imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" sizes="(min-width: 1024px) 26rem, 80vw" />
                    <div className="mt-5 flex items-baseline justify-between gap-4">
                      <h3 className="text-2xl leading-tight">{service.title}</h3>
                      <span className="shrink-0 text-sm text-ink/40">{String(i + 1).padStart(2, "0")} / {String(site.services.length).padStart(2, "0")}</span>
                    </div>
                    {service.description && <p className="mt-2 line-clamp-2 text-pretty text-ink/60">{service.description}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          </div>
        </section>
      )}

      {/* Portofolio: komposisi tak simetris, foto terbuka dari bawah dan bergeser pelan. */}
      {projects.length > 0 && (
        <section data-bg="pearl" className="wrap section">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead title={text(site.portfolioTitle, "Pernikahan yang kami rayakan")} />
            <Link href="/portofolio" className="link-line reveal">Semua portofolio</Link>
          </div>
          <ul className="rail mt-10 sm:mt-16 md:mx-0 md:grid md:grid-cols-12 md:gap-6 md:overflow-visible md:px-0">
            {projects.map((project, i) => (
              <li key={project.id} className={`w-[85%] min-w-0 md:w-auto ${i === 0 ? "md:col-span-7 md:row-span-2" : i === 1 ? "md:col-span-5 md:mt-24" : "md:col-span-4 md:col-start-9 md:-mt-6"}`}>
                <Link href={`/portofolio/${project.slug}`} className="group block" data-cursor="Lihat">
                  <Photo src={project.coverImage || project.images[0]} alt={project.title} clip parallax className={`rounded-[24px] ${i === 0 ? "aspect-[4/5]" : "aspect-[4/5] md:aspect-[5/6]"}`} sizes="(min-width: 768px) 55vw, 85vw" />
                  <div className="reveal mt-5">
                    <h3 className="text-2xl leading-tight sm:text-[1.75rem]">{project.title}</h3>
                    {(project.location || project.dateLabel) && <p className="mt-1 text-sm text-ink/55">{[project.location, project.dateLabel].filter(Boolean).join(", ")}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Paket: satu paket unggulan gelap, lainnya terang. */}
      {packages.length > 0 && (
        <section data-bg="blush" className="section surface-blush">
          <div className="wrap" data-exit>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead title={text(site.packagesTitle, "Paket dengan harga terbuka")} intro={text(site.packagesIntro, "Harga jelas sejak awal. Setiap paket bisa disesuaikan setelah konsultasi.")} />
              <Link href="/paket#cari-paket" className="link-line reveal">Cari paket sesuai budget</Link>
            </div>
            <div className="rail mt-10 items-stretch sm:mt-14 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
              {packages.map((item, i) => (
                <div key={item.id} className={`reveal w-[86%] sm:w-[60%] lg:w-auto ${i === 1 ? "lg:-mt-8 lg:mb-8" : ""}`} style={{ ["--d" as string]: `${i * 110}ms` }}>
                  <PackageCard site={site} item={item} featured={highlight >= 0 ? i === highlight : packages.length === 3 && i === 1} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Alur kerja: judul menempel di kiri, kartu langkah menumpuk saat digulir. */}
      <section data-bg="pearl" className="wrap section grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHead title={text(site.processTitle, "Dari obrolan pertama sampai hari-H")} intro={text(site.processIntro, "Langkah yang membuat persiapan terasa ringan.")} />
        </div>
        <ol className="grid gap-5">
          {steps.map((step, i) => (
            <li key={step.title} data-stack-card style={{ top: `calc(7rem + ${i * 1.25}rem)` }}
              className={`sticky flex min-h-[15rem] origin-top flex-col justify-between rounded-[28px] p-7 shadow-[0_30px_60px_-40px_rgb(26_17_20/.5)] sm:min-h-[17rem] sm:p-10 ${i === steps.length - 1 ? "on-dark bg-ink text-pearl" : "bg-white"}`}>
              <span className={`display text-[clamp(3.5rem,8vw,6rem)] leading-none ${i === steps.length - 1 ? "text-gold-soft" : "text-gold-deep"}`}>{i + 1}</span>
              <div className="mt-8">
                <h3 className="text-[1.75rem] leading-tight sm:text-[2rem]">{step.title}</h3>
                <p className={`mt-3 max-w-md text-pretty ${i === steps.length - 1 ? "text-pearl/70" : "text-ink/60"}`}>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Testimoni: kutipan besar terisi kata demi kata, sisanya mengalir dalam dua baris. */}
      {lead && (
        <section data-bg="soft" className="section surface-soft overflow-hidden">
          <figure className="wrap max-w-5xl" data-exit>
            <blockquote className="text-pretty text-[clamp(1.6rem,3.8vw,3rem)] font-bold leading-[1.18] tracking-[-.03em]" data-words>“{lead.quote}”</blockquote>
            <figcaption className="reveal mt-8 flex items-center gap-4">
              {lead.photoUrl && <img src={lead.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover" />}
              <span><span className="block font-semibold">{lead.name}</span>{lead.role && <span className="block text-sm text-ink/55">{lead.role}</span>}</span>
            </figcaption>
          </figure>
          {loop.length > 0 && (
            <div className="mt-16 grid gap-4 sm:mt-20">
              {[0, 1].map((row) => (
                <div key={row} className="marquee-wrap overflow-hidden" aria-hidden={row === 1 || undefined}>
                  <ul className={`marquee ${row === 1 ? "reverse" : ""}`} style={{ ["--speed" as string]: `${loop.length * 9}s` }}>
                    {[...loop, ...loop].map((item, i) => (
                      <li key={`${item.id}-${i}`} className="flex w-[18rem] shrink-0 flex-col rounded-[22px] bg-white/80 p-6 sm:w-[24rem]" aria-hidden={i >= loop.length || undefined}>
                        <p className="flex-1 text-pretty text-ink/75">“{item.quote}”</p>
                        <p className="mt-5 font-semibold">{item.name}</p>
                        {item.role && <p className="text-sm text-ink/50">{item.role}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          <p className="mt-12 text-center"><Link href="/testimoni" className="link-line">Baca semua cerita</Link></p>
        </section>
      )}

      <CtaBand site={site} source="beranda" />
    </>
  );
}
