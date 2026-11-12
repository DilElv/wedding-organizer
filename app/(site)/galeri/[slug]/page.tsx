import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { albumCover, getSite, toGalleryItem } from "@/lib/javiera";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { GalleryGrid } from "@/components/site/gallery";

async function loadAlbum(slug: string) {
  const site = await getSite();
  const album = await prisma.galleryAlbum.findFirst({
    where: { profileId: site.id, slug, isPublished: true },
    include: { items: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } } },
  });
  return { site, album };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { album } = await loadAlbum(slug);
  if (!album) return { title: "Album tidak ditemukan" };
  const cover = albumCover(album);
  return { title: album.title, description: album.description || `Album ${album.title} oleh Javiera Wedding.`, openGraph: cover ? { images: [cover] } : undefined };
}

export default async function AlbumPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { site, album } = await loadAlbum(slug);
  if (!album) notFound();
  const photos = album.items.filter((i) => i.kind === "IMAGE").length;
  const videos = album.items.length - photos;
  return (
    <>
      <PageHero crumb="Galeri" title={album.title} intro={album.description}>
        <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-ink/60">
          {album.category && <span>{album.category}</span>}
          <span>{photos} foto{videos ? ` · ${videos} video` : ""}</span>
          <Link href="/galeri" className="link-line"><ArrowLeft size={16} aria-hidden /> Semua album</Link>
        </p>
      </PageHero>
      <section data-bg="pearl" className="wrap pb-20">
        {album.items.length === 0 ? <p className="text-center text-ink/60">Album ini belum berisi foto.</p> : <GalleryGrid items={album.items.map(toGalleryItem)} filter={false} />}
      </section>
      <CtaBand site={site} source="galeri" />
    </>
  );
}
