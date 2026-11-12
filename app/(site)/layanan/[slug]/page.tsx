import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { getSite } from "@/lib/javiera";
import { formatRupiah } from "@/lib/money";
import { Photo } from "@/components/site/art";
import { CtaBand, wa } from "@/components/site/blocks";
import { GalleryGrid } from "@/components/site/gallery";
import { RichText } from "@/components/site/rich-text";

async function load(slug: string) {
  const site = await getSite();
  return { site, service: site.services.find((s) => s.slug === slug) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { service } = await load(slug);
  if (!service) return { title: "Layanan tidak ditemukan" };
  return {
    title: service.seoTitle || service.title,
    description: service.seoDescription || service.description,
    openGraph: service.imageUrl ? { images: [service.imageUrl] } : undefined,
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { site, service } = await load(slug);
  if (!service) notFound();
  const link = wa(site, service.whatsappMessage || `Halo ${site.brandName}, saya ingin berkonsultasi tentang layanan ${service.title}.`);
  const others = site.services.filter((s) => s.id !== service.id).slice(0, 3);
  const cta = service.ctaLabel || "Konsultasikan layanan ini";

  return (
    <>
      <section data-bg="pearl" className="pb-10 pt-32 sm:pt-40 lg:pt-44">
        <div className="wrap">
          <nav aria-label="Jejak halaman" className="flex flex-wrap items-center gap-x-2 text-sm text-ink/55">
            <Link href="/" className="inline-flex min-h-10 items-center hover:text-ink">Beranda</Link><span aria-hidden>/</span>
            <Link href="/layanan" className="inline-flex min-h-10 items-center hover:text-ink">Layanan</Link><span aria-hidden>/</span>
            <span className="text-ink">{service.title}</span>
          </nav>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-end lg:gap-16">
            <div>
              <h1 className="rise text-balance text-[clamp(2.6rem,7vw,5.6rem)] leading-[1.06]">{service.title}</h1>
              <p className="rise-2 reveal mt-6 max-w-2xl text-pretty text-lg text-ink/70 sm:text-xl">{service.description}</p>
            </div>
            <aside className="reveal rounded-[24px] bg-white p-6 shadow-[0_24px_60px_-40px_rgb(26_17_20/.45)] sm:p-8">
              <p className="text-sm text-ink/55">{service.priceLabel || (service.priceAmount ? "Mulai dari" : "Harga")}</p>
              <p className="display mt-1 text-[clamp(1.9rem,4vw,2.6rem)] leading-tight tabular-nums">{service.priceAmount ? formatRupiah(service.priceAmount) : "Sesuai kebutuhan"}</p>
              {link ? (
                <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-solid mt-6 w-full"><MessageCircle size={18} aria-hidden /> {cta}</a>
              ) : (
                <Link href="/kontak" className="btn-solid mt-6 w-full">{cta}</Link>
              )}
              <p className="mt-3 text-center text-sm text-ink/50">Konsultasi pertama gratis.</p>
            </aside>
          </div>
        </div>
      </section>

      {service.imageUrl && (
        <div className="wrap">
          <Photo src={service.imageUrl} alt={service.title} priority className="aspect-[4/3] rounded-[28px] sm:aspect-[16/7]" sizes="(min-width: 1216px) 1216px, 100vw" />
        </div>
      )}

      <section data-bg="pearl" className="wrap section grid gap-12 lg:grid-cols-[1.25fr_.75fr] lg:gap-20">
        <div className="min-w-0">
          {service.body ? <RichText value={service.body} /> : <p className="text-pretty text-lg leading-relaxed text-ink/75">{service.description}</p>}
        </div>
        {service.features.length > 0 && (
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 className="text-2xl leading-snug">Yang Anda dapatkan</h2>
            <ul className="mt-6 space-y-4 border-t border-ink/10 pt-6">
              {service.features.map((feature) => (
                <li key={feature} className="flex gap-3 text-ink/80"><Check size={20} className="mt-0.5 shrink-0 text-gold-deep" aria-hidden />{feature}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {service.images.length > 0 && (
        <section data-bg="soft" className="wrap pb-20 sm:pb-28">
          <h2 className="mb-8 text-[clamp(1.8rem,4vw,2.8rem)] leading-snug">Contoh hasil kerja</h2>
          <GalleryGrid filter={false} items={service.images.map((src, i) => ({ id: `${service.id}-${i}`, src, alt: `${service.title}, foto ${i + 1}` }))} />
        </section>
      )}

      {others.length > 0 && (
        <section data-bg="pearl" className="wrap pb-20 sm:pb-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] leading-snug">Layanan lainnya</h2>
            <Link href="/layanan" className="link-line"><ArrowLeft size={16} aria-hidden /> Semua layanan</Link>
          </div>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => (
              <li key={s.id}>
                <Link href={`/layanan/${s.slug}`} className="group flex items-center gap-4 rounded-[20px] bg-white p-3 pr-5 transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(26_17_20/.5)]">
                  <Photo src={s.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-[14px]" sizes="80px" />
                  <span className="min-w-0 flex-1 font-semibold leading-snug">{s.title}</span>
                  <ArrowUpRight size={18} aria-hidden className="shrink-0 text-ink/45 transition-colors group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaBand site={site} source="layanan" />
    </>
  );
}
