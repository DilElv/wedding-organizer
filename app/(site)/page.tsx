import Link from "next/link";
import { ArrowRight, ArrowUpRight, MessageCircle, Quote } from "lucide-react";
import { JAVIERA_DEFAULTS, getSite, parseStats, text } from "@/lib/javiera";
import { ArchOutline, Divider, Photo, Rings } from "@/components/site/art";
import { CtaBand, PackageCard, SectionHead, wa } from "@/components/site/blocks";

const steps = [
  { title: "Konsultasi", body: "Kami mendengar cerita, budget, dan bayangan Anda tentang hari itu. Gratis, tanpa komitmen." },
  { title: "Konsep dan anggaran", body: "Moodboard, rincian biaya, dan jadwal kerja dirangkum jelas sebelum Anda memutuskan." },
  { title: "Persiapan", body: "Vendor, dekorasi, rundown, dan geladi kami kelola. Anda cukup memberi persetujuan." },
  { title: "Hari pernikahan", body: "Tim kami berjaga di lokasi dari pagi, supaya Anda dan keluarga bisa menikmati setiap momen." },
];

export default async function HomePage() {
  const site = await getSite();
  const stats = parseStats(site.stats);
  const link = wa(site);
  const featuredProjects = site.portfolio.filter((p) => p.isFeatured).concat(site.portfolio.filter((p) => !p.isFeatured)).slice(0, 3);
  const packages = site.packages.slice(0, 3);
  const highlight = packages.findIndex((p) => p.isHighlighted);
  const quotes = site.testimonials;
  const lead = quotes.find((q) => q.isFeatured) ?? quotes[0];
  const restQuotes = quotes.filter((q) => q.id !== lead?.id);
  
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

      {/* 1. Hero: judul besar di kiri, lengkungan foto bertingkat di kanan */}
      <section className="relative isolate overflow-hidden bg-ink text-pearl">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_82%_30%,rgb(200_162_90/.26),transparent_65%),radial-gradient(40%_50%_at_0%_100%,rgb(168_104_93/.18),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="lg:col-span-7">
            <h1 className="rise max-w-3xl text-balance text-[clamp(2.5rem,6.4vw,5.6rem)] leading-[1.02]">{text(site.heroTitle, JAVIERA_DEFAULTS.heroTitle)}</h1>
            <p className="rise-3 mt-7 max-w-xl text-pretty text-lg text-pearl/75 sm:text-xl">{text(site.heroSubtitle, JAVIERA_DEFAULTS.heroSubtitle)}</p>
            <div className="rise-3 mt-10 flex flex-col gap-3 sm:flex-row">
              {link ? (
                <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold"><MessageCircle size={19} aria-hidden /> {text(site.heroCtaLabel, "Konsultasi Gratis")}</a>
              ) : (
                <Link href="/kontak" className="btn-gold">{text(site.heroCtaLabel, "Konsultasi Gratis")}</Link>
              )}
              <Link href="/portofolio" className="btn-line text-pearl">{text(site.heroSecondaryLabel, "Lihat Portofolio")} <ArrowRight size={18} aria-hidden /></Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[26rem] lg:col-span-5 lg:max-w-none">
            <ArchOutline className="absolute -right-4 -top-4 h-full w-full text-gold/70 sm:-right-6 sm:-top-6" />
            <Photo src={site.heroImage} alt={`Pasangan pengantin bersama ${site.brandName}`} shape="arch" priority className="aspect-[4/5] shadow-gold" sizes="(min-width: 1024px) 40vw, 90vw" />
            <div className="absolute -bottom-5 -left-3 grid h-24 w-24 place-items-center rounded-full border border-gold bg-ink text-gold sm:-left-8 sm:h-28 sm:w-28" aria-hidden>
              <Rings className="w-14 sm:w-16" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Tentang: kolase foto bertumpuk + cerita + angka nyata */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:py-28 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div className="reveal relative mx-auto w-full max-w-lg lg:max-w-none">
          <Photo src={site.aboutImage || site.gallery[0]?.imageUrl} alt={`Tim ${site.brandName}`} className="aspect-[4/5] w-[78%]" />
          <Photo src={site.gallery[1]?.imageUrl} alt="Detail dekorasi pernikahan" className="absolute -bottom-10 right-0 aspect-square w-[46%] border-[6px] border-pearl shadow-gold" />
        </div>
        <div className="reveal pb-10 lg:pb-0">
          <h2 className="text-balance text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.08]">{text(site.aboutTitle, JAVIERA_DEFAULTS.aboutTitle)}</h2>
          <Divider className="mt-6 h-4 w-36 text-gold-deep/70" />
          <p className="mt-6 max-w-lg text-pretty text-lg text-ink/75">{text(site.aboutDescription, JAVIERA_DEFAULTS.aboutDescription)}</p>
          {stats.length > 0 && (
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t hairline pt-8">
              {stats.slice(0, 3).map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-ink/60">{stat.label}</dt>
                  <dd className="gold-text font-sdisplay text-4xl leading-none sm:text-5xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link href="/tentang" className="mt-10 inline-flex min-h-12 items-center gap-2 border-b border-gold-deep pb-1 font-semibold text-gold-deep hover:gap-3">Kenali Javiera <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </section>

      {/* 4. Layanan: daftar editorial dengan judul menempel di kiri */}
      {site.services.length > 0 && (
        <section className="bg-pearl-2 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[.8fr_1.2fr] lg:gap-20 lg:px-8">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead title="Semua yang Anda butuhkan, dalam satu tim" intro="Pilih satu layanan atau serahkan seluruh persiapan kepada kami." />
              <Link href="/layanan" className="btn-line mt-8">Lihat semua layanan <ArrowRight size={18} aria-hidden /></Link>
            </div>
            <ol className="border-t hairline">
              {site.services.slice(0, 6).map((service, i) => (
                <li key={service.id} className="reveal border-b hairline">
                  <Link href={`/layanan#${service.id}`} className="group grid grid-cols-[auto_1fr_auto] items-start gap-5 py-7 sm:gap-8 sm:py-9">
                    <span className="font-sdisplay text-2xl text-gold-deep/70 sm:text-3xl">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-sdisplay text-2xl transition-colors group-hover:text-gold-deep sm:text-[2rem]">{service.title}</span>
                      <span className="mt-2 block max-w-xl text-pretty text-ink/65">{service.description}</span>
                    </span>
                    <ArrowUpRight className="mt-2 text-gold-deep transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 5. Portofolio pilihan: bento tak simetris */}
      {featuredProjects.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead title="Pernikahan yang pernah kami rayakan" />
            <Link href="/portofolio" className="inline-flex min-h-12 items-center gap-2 border-b border-gold-deep pb-1 font-semibold text-gold-deep hover:gap-3">Semua portofolio <ArrowRight size={18} aria-hidden /></Link>
          </div>
          <ul className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3 md:grid-rows-2">
            {featuredProjects.map((project, i) => (
              <li key={project.id} className={`min-w-0 ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}>
                <Link href={`/portofolio/${project.slug}`} className="group relative block h-full min-h-72 overflow-hidden">
                  <Photo src={project.coverImage} alt={project.title} className={`h-full w-full ${i === 0 ? "aspect-[4/3] md:aspect-auto md:min-h-[34rem]" : "aspect-[4/3]"}`} imgClassName="transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 768px) 50vw, 100vw" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-6 pt-24 text-pearl">
                    <span className="block font-sdisplay text-2xl sm:text-3xl">{project.title}</span>
                    <span className="mt-1 block text-sm text-pearl/75">{[project.location, project.dateLabel].filter(Boolean).join(", ")}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 6. Paket: latar gelap, kartu tengah menonjol */}
      {packages.length > 0 && (
        <section className="relative isolate overflow-hidden bg-ink py-24 text-pearl sm:py-32">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgb(200_162_90/.2),transparent_65%)]" />
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHead align="center" dark title="Paket yang transparan" intro="Harga jelas sejak awal. Setiap paket dapat disesuaikan dengan kebutuhan Anda." />
            <div className="mt-20 grid items-stretch gap-8 lg:grid-cols-3">
              {packages.map((item, i) => (
                <div key={item.id} className="reveal"><PackageCard site={site} item={item} featured={highlight >= 0 ? i === highlight : packages.length === 3 && i === 1} /></div>
              ))}
            </div>
            <p className="mt-12 text-center"><Link href="/paket" className="inline-flex min-h-12 items-center gap-2 text-gold-soft hover:gap-3">Bandingkan semua paket <ArrowRight size={18} aria-hidden /></Link></p>
          </div>
        </section>
      )}

      {/* 7. Alur kerja: empat kolom bernomor besar di atas garis emas */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
        <SectionHead align="center" title="Dari obrolan pertama sampai hari-H" intro="Empat langkah yang membuat persiapan terasa ringan." />
        <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {steps.map((step, i) => (
            <li key={step.title} className="reveal relative border-t-2 border-gold pt-8 lg:px-8 lg:first:pl-0 lg:last:pr-0">
              <span className="gold-text font-sdisplay text-7xl leading-none sm:text-8xl">{i + 1}</span>
              <h3 className="mt-5 text-2xl sm:text-3xl">{step.title}</h3>
              <p className="mt-3 text-pretty text-ink/70">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 8. Testimoni: satu kutipan besar + deret kartu yang bisa digeser */}
      {lead && (
        <section className="bg-blush/70 py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-5 lg:px-8">
            <figure className="reveal text-center">
              <Quote className="mx-auto text-gold-deep" size={44} aria-hidden />
              <blockquote className="mt-6 text-pretty font-sdisplay text-[clamp(1.5rem,3.4vw,2.6rem)] leading-snug">{lead.quote}</blockquote>
              <figcaption className="mt-8 flex items-center justify-center gap-4">
                {lead.photoUrl && (
                  <img src={lead.photoUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
                )}
                <span className="text-left"><span className="block font-semibold">{lead.name}</span>{lead.role && <span className="block text-sm text-ink/60">{lead.role}</span>}</span>
              </figcaption>
            </figure>
          </div>
          {restQuotes.length > 0 && (
            <ul className="no-scrollbar mx-auto mt-16 flex max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 lg:px-8">
              {restQuotes.map((item) => (
                <li key={item.id} className="w-[85%] shrink-0 snap-start rounded-2xl bg-pearl p-7 shadow-soft sm:w-96">
                  <p className="text-pretty text-ink/80">{item.quote}</p>
                  <p className="mt-5 font-semibold">{item.name}</p>
                  {item.role && <p className="text-sm text-ink/60">{item.role}</p>}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-10 text-center"><Link href="/testimoni" className="inline-flex min-h-12 items-center gap-2 border-b border-gold-deep pb-1 font-semibold text-gold-deep hover:gap-3">Baca semua cerita <ArrowRight size={18} aria-hidden /></Link></p>
        </section>
      )}

      <CtaBand site={site} source="beranda" />
    </>
  );
}
