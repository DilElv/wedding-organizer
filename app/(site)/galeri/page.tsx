import type { Metadata } from "next";
import Link from "next/link";
import { Images } from "lucide-react";
import { albumCover, galleryOrder, getSite, text, toGalleryItem } from "@/lib/javiera";
import { Photo } from "@/components/site/art";
import { CtaBand, PageHero, SectionHead } from "@/components/site/blocks";
import { GalleryGrid } from "@/components/site/gallery";

export const metadata: Metadata = { title: "Galeri", description: "Album foto dan video dekorasi, akad, dan resepsi hasil karya Javiera Wedding." };

export default async function GalleryPage() {
  const site = await getSite();
  const albums = site.albums.filter((album) => album._count.items > 0);
  return (
    <>
      <PageHero crumb="Galeri" title={text(site.galleryTitle, "Momen yang kami rangkai")} intro={text(site.galleryIntro, "Dekorasi, suasana, dan detail kecil yang membuat hari pernikahan terasa utuh.")} />

      {albums.length > 0 && (
        <section data-bg="pearl" className="wrap pb-6">
          <SectionHead title="Album pernikahan" intro="Setiap album berisi foto dan video lengkap dari satu acara." />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, i) => (
              <li key={album.id} className="reveal" style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}>
                <Link href={`/galeri/${album.slug}`} className="group block" data-cursor="Buka">
                  <div className="relative">
                    <Photo src={albumCover(album)} alt={album.title} className="aspect-[4/5] rounded-[22px]" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-pearl/90 px-3 py-1 text-sm font-medium text-ink"><Images size={15} aria-hidden /> {album._count.items}</span>
                  </div>
                  <h3 className="mt-4 text-xl leading-snug sm:text-2xl">{album.title}</h3>
                  {album.category && <p className="mt-1 text-sm text-ink/55">{album.category}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section data-bg="pearl" className="wrap section">
        {albums.length > 0 && <SectionHead title="Semua foto & video" className="mb-10" />}
        {site.gallery.length === 0 ? (
          <p className="text-center text-ink/60">Galeri sedang diperbarui.</p>
        ) : (
          <GalleryGrid items={site.gallery.map(toGalleryItem)} order={galleryOrder(site.galleryCategories)} />
        )}
      </section>
      <CtaBand site={site} source="galeri" />
    </>
  );
}
