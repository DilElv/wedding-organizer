import { DragRail } from "@/components/site/drag-rail";
import Link from "next/link";
import { ArrowUpRight, Clock, Images, MapPin, MessageCircle, Package, Quote, Sparkles } from "lucide-react";
import { JAVIERA_DEFAULTS, albumCover, getSite, parseStats, parseSteps, text, toGalleryItem } from "@/lib/javiera";
import { formatRupiah } from "@/lib/money";
import { mapsEmbedUrl, mapsOpenUrl } from "@/lib/maps";
import { Photo } from "@/components/site/art";
import { CtaBand, PackageSummary, SectionHead, wa } from "@/components/site/blocks";
import { Faq } from "@/components/site/faq";

// Beranda merangkum seluruh isi situs: tiap bagian punya pratinjau singkat dan tautan langsung ke halamannya,
// jadi pengunjung paham apa yang ditawarkan tanpa harus membuka menu. Tiap bagian bisa disembunyikan dari dashboard.
export default async function HomePage() {
  const site = await getSite();
  const stats = parseStats(site.stats);
  const steps = parseSteps(site.processSteps);
  const link = wa(site);
  // Beranda menampilkan paket unggulan bila ada, supaya paket dari kategori berbeda bisa tampil bersama.
  const highlighted = site.packages.filter((p) => p.isHighlighted);
  const packages = (highlighted.length ? highlighted : site.packages).slice(0, 3);
  const highlight = highlighted.length ? (packages.length === 3 ? 1 : 0) : packages.findIndex((p) => p.isHighlighted);
  const quotes = site.testimonials;
  const lead = quotes.find((q) => q.isFeatured) ?? quotes[0];
  const restQuotes = quotes.filter((q) => q.id !== lead?.id);
  // Marquee butuh cukup banyak kartu agar barisnya tidak terputus.
  const loop = restQuotes.length ? Array.from({ length: Math.max(2, Math.ceil(6 / restQuotes.length)) }, () => restQuotes).flat() : [];
  const albums = site.albums.filter((a) => a._count.items > 0).slice(0, 3);
  const media = site.gallery.slice(0, 7).map(toGalleryItem);
  const embed = mapsEmbedUrl({ embed: site.mapsEmbedUrl, link: site.mapsUrl, address: site.officeAddress });
  const openMaps = mapsOpenUrl({ link: site.mapsUrl, address: site.officeAddress });

  const show = {
    services: site.homeShowServices && site.services.length > 0,
    gallery: site.homeShowGallery && (albums.length > 0 || media.length > 0),
    packages: site.homeShowPackages && packages.length > 0,
    process: site.homeShowProcess && steps.length > 0,
    testimonials: site.homeShowTestimonials && Boolean(lead),
    faq: site.homeShowFaq && site.faqs.length > 0,
    contact: site.homeShowContact && Boolean(embed || site.officeAddress || link),
  };

  // Peta isi situs tepat di bawah hero: satu ketukan menuju bagian yang dicari.
  const tour = [
    show.services && { href: "#layanan", icon: Sparkles, label: "Layanan", note: `${site.services.length} layanan` },
    show.gallery && { href: "#galeri", icon: Images, label: "Galeri", note: albums.length ? `${albums.length} album` : `${site.gallery.length} foto & video` },
    show.packages && { href: "#paket", icon: Package, label: "Paket & harga", note: `${site.packages.length} paket` },
    show.testimonials && { href: "#testimoni", icon: Quote, label: "Cerita klien", note: `${quotes.length} testimoni` },
    show.contact && { href: "#kontak", icon: MapPin, label: "Kontak & lokasi", note: "Konsultasi gratis" },
  ].filter(Boolean) as { href: string; icon: typeof Sparkles; label: string; note: string }[];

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
          <h1 className="rise mx-auto max-w-5xl text-balance text-[clamp(2.6rem,8vw,7rem)] leading-[1.06]">{text(site.heroTitle, JAVIERA_DEFAULTS.heroTitle)}</h1>
          <p className="reveal mx-auto mt-7 max-w-xl text-pretty text-lg text-ink/65 sm:text-xl">{text(site.heroSubtitle, JAVIERA_DEFAULTS.heroSubtitle)}</p>
          <div className="reveal mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ ["--d" as string]: "120ms" }}>
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" data-magnetic className="btn-solid w-full sm:w-auto"><MessageCircle size={18} aria-hidden /> {text(site.heroCtaLabel, "Konsultasi gratis")}</a>
            ) : (
              <Link href="/kontak" data-magnetic className="btn-solid w-full sm:w-auto">{text(site.heroCtaLabel, "Konsultasi gratis")}</Link>
            )}
            <Link href="/galeri" data-magnetic className="btn-ghost w-full sm:w-auto">{text(site.heroSecondaryLabel, "Lihat galeri")}</Link>
          </div>
        </div>
        <div data-hero className="hero-arch relative h-[72svh] min-h-[24rem] overflow-hidden sm:h-[88svh]">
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

      {/* Peta isi situs: pengunjung langsung tahu apa saja yang ada. */}
      {tour.length > 0 && (
        <nav aria-label="Isi halaman" className="wrap relative z-10 -mt-10 sm:-mt-14">
          <ul className="grid grid-cols-2 gap-2 rounded-[26px] bg-white p-2.5 shadow-[0_30px_70px_-40px_rgb(26_17_20/.45)] sm:p-3 md:grid-cols-5">
            {tour.map(({ href, icon: Icon, label, note }, i) => (
              <li key={href} className={i === tour.length - 1 && tour.length % 2 ? "col-span-2 md:col-span-1" : ""}>
                <a href={href} className="group flex min-h-[4.5rem] items-center gap-3 rounded-[18px] px-3 py-3 transition-colors hover:bg-pearl-2 sm:px-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pearl-2 text-gold-deep transition-colors group-hover:bg-ink group-hover:text-gold-soft"><Icon size={19} aria-hidden /></span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{label}</span>
                    <span className="block truncate text-sm text-ink/60">{note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Pernyataan besar yang terisi kata demi kata saat digulir. */}
      <section data-bg="pearl" className="wrap section">
        <p className="max-w-5xl text-pretty text-[clamp(1.6rem,4.2vw,3.5rem)] font-bold leading-[1.18] tracking-[-.03em]" data-words>
          {text(site.aboutDescription, JAVIERA_DEFAULTS.aboutDescription)}
        </p>
        <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-[1fr_auto] lg:items-end">
          {stats.length > 0 && (
            <dl className="grid grid-cols-3 gap-4 sm:gap-10">
              {stats.slice(0, 3).map((stat, i) => (
                <div key={stat.label} className="reveal flex min-w-0 flex-col-reverse border-t border-gold/50 pt-5" style={{ ["--d" as string]: `${i * 90}ms` }}>
                  <dt className="mt-2 text-sm leading-snug text-ink/60">{stat.label}</dt>
                  <dd className="display text-[clamp(2rem,6vw,4.2rem)] leading-[1.08]">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link href="/tentang" data-magnetic className="reveal btn-ghost self-start lg:self-end">Kenali tim kami</Link>
        </div>
      </section>

      {/* Layanan: tiap kartu membuka halaman detail layanan. Layar lebar: dipin dan berjalan horizontal. */}
      {show.services && (
        <section id="layanan" data-bg="soft" className="surface-soft scroll-mt-20 overflow-hidden">
          {/* Pin di elemen dalam: pembungkus pin GSAP tidak boleh mengapit node yang dilepas React saat pindah halaman. */}
          <div className="py-[4.5rem] md:py-28">
            <div className="wrap flex flex-wrap items-end justify-between gap-6">
              <SectionHead title={text(site.servicesTitle, "Satu tim untuk seluruh persiapan")} intro={text(site.servicesIntro, "Pilih satu layanan, atau serahkan semuanya kepada kami.")} />
              <Link href="/layanan" className="link-line reveal">Semua layanan <ArrowUpRight size={16} aria-hidden /></Link>
            </div>
            <div className="mt-10 sm:mt-14">
              <DragRail label="Daftar layanan">
                {site.services.map((service, i) => (
                  <li key={service.id} className="reveal w-[80%] sm:w-[46%] lg:w-[clamp(18rem,26vw,23rem)]" style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}>
                    <Link href={`/layanan/${service.slug}`} className="group block" data-cursor="Lihat">
                      <Photo src={service.imageUrl} alt={service.title} className="aspect-[4/5] rounded-[24px]" imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" sizes="(min-width: 1024px) 23rem, 80vw" />
                      <div className="mt-5 flex items-baseline justify-between gap-4">
                        <h3 className="text-2xl leading-snug">{service.title}</h3>
                        <span className="shrink-0 text-sm tabular-nums text-ink/50">{String(i + 1).padStart(2, "0")} / {String(site.services.length).padStart(2, "0")}</span>
                      </div>
                      {service.description && <p className="mt-2 line-clamp-3 text-pretty leading-relaxed text-ink/65">{service.description}</p>}
                      <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                        {service.priceAmount ? <span className="text-ink/70">Mulai <span className="font-semibold tabular-nums text-ink">{formatRupiah(service.priceAmount)}</span></span> : <span />}
                        <span className="inline-flex items-center gap-1 font-semibold text-gold-deep">Lihat detail <ArrowUpRight size={15} aria-hidden /></span>
                      </p>
                    </Link>
                  </li>
                ))}
              </DragRail>
            </div>
          </div>
        </section>
      )}

      {/* Galeri: album terbaru, atau kolase foto bila belum ada album. */}
      {show.gallery && (
        <section id="galeri" data-bg="pearl" className="wrap section scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead title={text(site.galleryTitle, "Momen yang kami abadikan")} intro={text(site.galleryIntro, "Album lengkap dari pernikahan yang kami tangani, berisi foto dan video.")} />
            <Link href="/galeri" className="link-line reveal">Buka galeri <ArrowUpRight size={16} aria-hidden /></Link>
          </div>
          {albums.length > 0 ? (
            <ul className="rail mt-10 sm:mt-14 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
              {albums.map((album, i) => (
                <li key={album.id} className="reveal w-[80%] md:w-auto" style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <Link href={`/galeri/${album.slug}`} className="group block" data-cursor="Buka">
                    <div className="relative">
                      <Photo src={albumCover(album)} alt={album.title} className="aspect-[4/5] rounded-[24px]" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" sizes="(min-width: 768px) 33vw, 80vw" />
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-pearl/90 px-3 py-1 text-sm font-medium text-ink"><Images size={15} aria-hidden /> {album._count.items}</span>
                    </div>
                    <h3 className="mt-4 text-xl leading-snug sm:text-2xl">{album.title}</h3>
                    {album.category && <p className="mt-1 text-sm text-ink/60">{album.category}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 md:grid-cols-4">
              {media.map((item, i) => (
                <li key={item.id} className={`reveal ${i === 0 ? "col-span-2 row-span-2" : ""}`} style={{ ["--d" as string]: `${(i % 4) * 60}ms` }}>
                  <Link href="/galeri" className="group block h-full" aria-label={`Buka galeri: ${item.caption || item.alt}`}>
                    <Photo src={item.kind === "VIDEO" ? item.poster : item.src} alt={item.alt} className="aspect-square h-full rounded-[18px]" imgClassName="transition-transform duration-700 group-hover:scale-[1.05]" sizes="(min-width: 768px) 25vw, 50vw" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Paket: kartu tetap tajam dan terbaca selama di layar. */}
      {show.packages && (
        <section id="paket" data-bg="blush" className="section surface-blush scroll-mt-20">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead title={text(site.packagesTitle, "Paket dengan harga terbuka")} intro={text(site.packagesIntro, "Harga jelas sejak awal. Setiap paket bisa disesuaikan setelah konsultasi.")} />
              <div className="reveal flex flex-wrap gap-x-6 gap-y-2">
                <Link href="/paket" className="link-line">Semua paket <ArrowUpRight size={16} aria-hidden /></Link>
                <Link href="/paket#cari-paket" className="link-line">Cari sesuai budget</Link>
              </div>
            </div>
            <div className="rail mt-10 items-stretch sm:mt-14 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
              {packages.map((item, i) => (
                <div key={item.id} className="reveal w-[86%] sm:w-[58%] lg:w-auto" style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <Link href={`/paket#paket-${item.slug}`} className="group block h-full rounded-[24px]">
                    <PackageSummary item={item} featured={highlight >= 0 ? i === highlight : packages.length === 3 && i === 1} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Alur kerja: judul menempel di kiri, kartu langkah solid bertumpuk; kartu yang tertutup hilang penuh. */}
      {show.process && (
        <section data-bg="pearl" className="wrap section grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead title={text(site.processTitle, "Dari obrolan pertama sampai hari-H")} intro={text(site.processIntro, "Langkah yang membuat persiapan terasa ringan.")} />
          </div>
          <ol className="grid gap-5">
            {steps.map((step, i) => {
              const last = i === steps.length - 1;
              return (
                <li key={step.title} data-stack-card style={{ top: `calc(6.5rem + ${i * 1.1}rem)`, zIndex: i + 1 }}
                  className={`sticky flex min-h-[15rem] origin-top flex-col justify-between rounded-[28px] border p-7 shadow-[0_24px_50px_-30px_rgb(26_17_20/.45)] sm:min-h-[17rem] sm:p-10 ${last ? "on-dark border-ink bg-ink text-pearl" : "border-ink/10 bg-white text-ink"}`}>
                  <span className={`display text-[clamp(3rem,7vw,5.5rem)] leading-[1.05] ${last ? "text-gold-soft" : "text-gold-deep"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <div className="mt-8">
                    <h3 className="text-[1.65rem] leading-snug sm:text-[2rem]">{step.title}</h3>
                    <p className={`mt-3 max-w-md text-pretty leading-relaxed ${last ? "text-pearl/80" : "text-ink/70"}`}>{step.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Testimoni: kutipan besar, sisanya mengalir dalam dua baris. */}
      {show.testimonials && lead && (
        <section id="testimoni" data-bg="soft" className="section surface-soft scroll-mt-20 overflow-hidden">
          <figure className="wrap max-w-5xl">
            <blockquote className="text-pretty text-[clamp(1.5rem,3.6vw,2.8rem)] font-bold leading-[1.22] tracking-[-.025em]" data-words>“{lead.quote}”</blockquote>
            <figcaption className="reveal mt-8 flex items-center gap-4">
              {lead.photoUrl && <img src={lead.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover" />}
              <span><span className="block font-semibold">{lead.name}</span>{lead.role && <span className="block text-sm text-ink/60">{lead.role}</span>}</span>
            </figcaption>
          </figure>
          {loop.length > 0 && (
            <div className="mt-14 grid gap-4 sm:mt-20">
              {[0, 1].map((row) => (
                <div key={row} className="marquee-wrap overflow-hidden" aria-hidden={row === 1 || undefined}>
                  <ul className={`marquee ${row === 1 ? "reverse" : ""}`} style={{ ["--speed" as string]: `${loop.length * 9}s` }}>
                    {[...loop, ...loop].map((item, i) => (
                      <li key={`${item.id}-${i}`} className="flex w-[18rem] shrink-0 flex-col rounded-[22px] bg-white p-6 sm:w-[24rem]" aria-hidden={i >= loop.length || undefined}>
                        <p className="flex-1 text-pretty leading-relaxed text-ink/80">“{item.quote}”</p>
                        <p className="mt-5 font-semibold">{item.name}</p>
                        {item.role && <p className="text-sm text-ink/60">{item.role}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
          <p className="mt-12 text-center"><Link href="/testimoni" className="link-line">Baca semua cerita <ArrowUpRight size={16} aria-hidden /></Link></p>
        </section>
      )}

      {/* FAQ ringkas: jawaban cepat sebelum pengunjung bertanya. */}
      {show.faq && (
        <section data-bg="pearl" className="wrap section grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead title={text(site.faqTitle, "Pertanyaan yang sering diajukan")} />
            <Link href="/testimoni" className="link-line reveal mt-6">Semua pertanyaan <ArrowUpRight size={16} aria-hidden /></Link>
          </div>
          <Faq items={site.faqs.slice(0, 5)} />
        </section>
      )}

      {/* Kontak & lokasi: peta langsung, alamat, jam buka, dan tombol arah. */}
      {show.contact && (
        <section id="kontak" data-bg="soft" className="section surface-soft scroll-mt-20">
          <div className="wrap grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-stretch lg:gap-14">
            <div className="flex flex-col">
              <SectionHead title={text(site.contactTitle, "Mampir ke studio kami")} intro={text(site.contactIntro, "Konsultasi bisa lewat WhatsApp, atau datang langsung ke studio untuk melihat contoh dekorasi.")} />
              <dl className="reveal mt-8 space-y-5">
                {site.officeAddress && (
                  <div className="flex gap-4"><dt className="sr-only">Alamat</dt><MapPin size={20} aria-hidden className="mt-1 shrink-0 text-gold-deep" /><dd className="min-w-0 text-pretty text-ink/80">{site.officeName && <span className="block font-semibold text-ink">{site.officeName}</span>}{site.officeAddress}</dd></div>
                )}
                {site.officeHours && (
                  <div className="flex gap-4"><dt className="sr-only">Jam buka</dt><Clock size={20} aria-hidden className="mt-1 shrink-0 text-gold-deep" /><dd className="text-ink/80">{site.officeHours}</dd></div>
                )}
              </dl>
              <div className="reveal mt-8 flex flex-col gap-3 sm:flex-row lg:mt-auto lg:pt-8">
                {link && <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-solid"><MessageCircle size={18} aria-hidden /> Chat WhatsApp</a>}
                {openMaps && <a href={openMaps} target="_blank" rel="noopener noreferrer" data-track="maps" className="btn-ghost"><MapPin size={18} aria-hidden /> Buka di Google Maps</a>}
              </div>
            </div>
            {embed && (
              <div className="reveal overflow-hidden rounded-[26px] border border-ink/10 bg-pearl-2 shadow-[0_24px_60px_-40px_rgb(26_17_20/.45)]">
                <iframe src={embed} title={`Peta lokasi ${site.officeName || site.brandName}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="block aspect-[4/3] h-full min-h-[18rem] w-full border-0 lg:aspect-auto" />
              </div>
            )}
          </div>
        </section>
      )}

      <CtaBand site={site} source="beranda" />
    </>
  );
}
