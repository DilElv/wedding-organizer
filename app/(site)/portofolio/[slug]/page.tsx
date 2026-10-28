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
      <section className="relative isolate bg-ink text-pearl">
        <div className="mx-auto grid max-w-7xl items-end gap-10 px-5 pb-16 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-8 lg:pb-24">
          <div className="pb-2">
            <Link href="/portofolio" className="inline-flex min-h-11 items-center gap-2 text-sm text-pearl/70 hover:text-gold-soft"><ArrowLeft size={16} aria-hidden /> Semua portofolio</Link>
            <h1 className="rise mt-6 text-balance text-[clamp(2.4rem,6vw,4.8rem)] leading-[1.04]">{project.title}</h1>
            {project.summary && <p className="rise-2 mt-6 max-w-lg text-pretty text-lg text-pearl/75">{project.summary}</p>}
            <dl className="rise-3 mt-8 flex flex-wrap gap-x-8 gap-y-3 text-pearl/80">
              {project.location && <div className="flex items-center gap-2"><dt className="sr-only">Lokasi</dt><MapPin size={17} className="text-gold" aria-hidden /><dd>{project.location}</dd></div>}
              {project.dateLabel && <div className="flex items-center gap-2"><dt className="sr-only">Waktu</dt><CalendarDays size={17} className="text-gold" aria-hidden /><dd>{project.dateLabel}</dd></div>}
              {project.category && <div><dt className="sr-only">Jenis acara</dt><dd className="rounded-full border border-gold px-4 py-1 text-sm text-gold-soft">{project.category}</dd></div>}
            </dl>
          </div>
          <Photo src={cover} alt={project.title} priority className="aspect-[4/3] w-full shadow-gold" />
        </div>
      </section>

      {paragraphs.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-6 px-5 py-20 text-pretty text-lg leading-relaxed text-ink/80 sm:py-28">
          {paragraphs.map((paragraph, i) => <p key={i} className={i === 0 ? "font-sdisplay text-[clamp(1.4rem,2.6vw,2rem)] leading-snug text-ink" : ""}>{paragraph}</p>)}
        </section>
      )}

      {project.images.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:pb-28 lg:px-8">
          <GalleryGrid filter={false} items={project.images.map((src, i) => ({ id: `${project.id}-${i}`, src, alt: `${project.title}, foto ${i + 1}` }))} />
        </section>
      )}

      {link && (
        <section className="border-y hairline bg-pearl-2 py-14 text-center">
          <p className="font-sdisplay text-2xl sm:text-3xl">Suka dengan cerita ini?</p>
          <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-gold mt-6"><MessageCircle size={18} aria-hidden /> Rancang hari Anda bersama kami</a>
        </section>
      )}

      {next && next.id !== project.id && (
        <Link href={`/portofolio/${next.slug}`} className="group block bg-ink py-14 text-center text-pearl">
          <span className="text-sm text-pearl/60">Proyek berikutnya</span>
          <span className="mt-2 flex items-center justify-center gap-3 font-sdisplay text-3xl transition-colors group-hover:text-gold-soft sm:text-5xl">{next.title} <ArrowRight aria-hidden /></span>
        </Link>
      )}
      <CtaBand site={site} source={`portofolio-${project.slug}`} />
    </>
  );
}
