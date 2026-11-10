import type { Metadata } from "next";
import { getSite } from "@/lib/javiera";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { GalleryGrid } from "@/components/site/gallery";

export const metadata: Metadata = { title: "Galeri", description: "Galeri dekorasi, akad, dan resepsi hasil karya Javiera Wedding." };

export default async function GalleryPage() {
  const site = await getSite();
  return (
    <>
      <PageHero crumb="Galeri" title="Momen yang kami rangkai" intro="Dekorasi, suasana, dan detail kecil yang membuat hari pernikahan terasa utuh." />
      <section data-bg="pearl" className="wrap section">
        {site.gallery.length === 0 ? (
          <p className="text-center text-ink/60">Galeri sedang diperbarui.</p>
        ) : (
          <GalleryGrid items={site.gallery.map((g) => ({ id: g.id, src: g.imageUrl, alt: g.altText || g.caption || "Karya Javiera Wedding", caption: g.caption, category: g.category }))}
            order={(site.galleryCategories ?? "").split(/\r?\n/).map((c) => c.trim()).filter(Boolean)} />
        )}
      </section>
      <CtaBand site={site} source="galeri" />
    </>
  );
}
