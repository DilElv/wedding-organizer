import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin, CalendarDays, MessageCircle } from "lucide-react";
import { getSite } from "@/lib/javiera";
import { Photo } from "@/components/site/art";
import { CtaBand, wa } from "@/components/site/blocks";
import { GalleryGrid } from "@/components/site/gallery";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getSite()).portfolio.find((p) => p.slug === slug);
  if (!project) return { title: "Proyek tidak ditemukan" };
  const image = project.coverImage || project.images[0];
  return { title: project.title, description: project.summary || `Cerita pernikahan ${project.title} bersama Javiera Wedding.`, openGraph: { images: image ? [image] : undefined } };
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params;
  const site = await getSite();
  const index = site.portfolio.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = site.portfolio[index];
  const next = site.portfolio[(index + 1) % site.portfolio.length];
  const cover = project.coverImage || project.images[0];
  const link = wa(site, `Halo ${site.brandName}, saya terinspirasi dari pernikahan ${project.title}. Boleh berkonsultasi?`);
  const paragraphs = (project.story || "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <section className="border-b hairline">
        <div className="wrap grid items-end gap-10 pb-12 pt-24 sm:pt-32 md:grid-cols-[1fr_1.1fr] md:gap-12 lg:gap-16 lg:pb-20 lg:pt-40">
          <div className="pb-2">
            <Link href="/portofolio" className="inline-flex min-h-11 items-center gap-2 text-sm text-ink/60 hover:text-ink"><ArrowLeft size={16} aria-hidden /> Semua portofolio</Link>
            <h1 className="rise mt-6 text-balance text-[clamp(2.4rem,6vw,4.8rem)] leading-[1.04]">{project.title}</h1>
            {project.summary && <p className="rise-2 mt-6 max-w-lg text-pretty text-lg text-ink/70">{project.summary}</p>}
            <dl className="rise-3 mt-8 flex flex-wrap gap-x-8 gap-y-3 text-ink/75">
              {project.location && <div className="flex items-center gap-2"><dt className="sr-only">Lokasi</dt><MapPin size={17} className="text-gold-deep" aria-hidden /><dd>{project.location}</dd></div>}
              {project.dateLabel && <div className="flex items-center gap-2"><dt className="sr-only">Waktu</dt><CalendarDays size={17} className="text-gold-deep" aria-hidden /><dd>{project.dateLabel}</dd></div>}
              {project.category && <div><dt className="sr-only">Jenis acara</dt><dd className="rounded-full border border-ink/15 px-4 py-1 text-sm">{project.category}</dd></div>}
            </dl>
          </div>
          <Photo src={cover} alt={project.title} priority parallax className="rise-2 aspect-[4/3] w-full rounded-[20px]" />
        </div>
      </section>

      {paragraphs.length > 0 && (
        <section data-bg="pearl" className="wrap section max-w-3xl space-y-6 text-pretty text-lg leading-relaxed text-ink/75">
          {paragraphs.map((paragraph, i) => <p key={i} className={i === 0 ? "display text-[clamp(1.5rem,2.8vw,2.1rem)] leading-snug text-ink" : ""}>{paragraph}</p>)}
        </section>
      )}

      {project.images.length > 0 && (
        <section className="wrap pb-16 sm:pb-24">
          <GalleryGrid filter={false} items={project.images.map((src, i) => ({ id: `${project.id}-${i}`, src, alt: `${project.title}, foto ${i + 1}` }))} />
        </section>
      )}

      {link && (
        <section data-bg="blush" className="surface-blush px-5 py-20 text-center">
          <p className="display text-2xl sm:text-3xl">Suka dengan cerita ini?</p>
          <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-solid mt-6"><MessageCircle size={18} aria-hidden /> Rancang hari Anda bersama kami</a>
        </section>
      )}

      {next && next.id !== project.id && (
        <Link href={`/portofolio/${next.slug}`} className="group block border-t hairline px-5 py-16 text-center">
          <span className="text-sm text-ink/55">Proyek berikutnya</span>
          <span className="display mt-2 flex items-center justify-center gap-3 text-3xl transition-colors group-hover:text-gold-deep sm:text-5xl">{next.title} <ArrowRight aria-hidden /></span>
        </Link>
      )}
      <CtaBand site={site} source={`portofolio-${project.slug}`} />
    </>
  );
}
