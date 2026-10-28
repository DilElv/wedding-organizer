import type { Metadata } from "next";
import { getSite } from "@/lib/javiera";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { PortfolioGrid } from "@/components/site/portfolio-grid";

export const metadata: Metadata = { title: "Portofolio", description: "Pernikahan yang pernah kami rancang dan kerjakan, lengkap dengan cerita di baliknya." };

export default async function PortfolioPage() {
  const site = await getSite();
  return (
    <>
      <PageHero crumb="Portofolio" title="Cerita dari hari-hari yang kami rayakan" intro="Setiap pernikahan punya karakter sendiri. Berikut beberapa yang pernah kami tangani." />
      <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
        {site.portfolio.length === 0 ? (
          <p className="text-center text-ink/60">Portofolio sedang kami susun. Hubungi kami untuk melihat contoh karya.</p>
        ) : (
          <PortfolioGrid items={site.portfolio.map((p) => ({ slug: p.slug, title: p.title, location: p.location, dateLabel: p.dateLabel, category: p.category, cover: p.coverImage || p.images[0] }))} />
        )}
      </section>
      <CtaBand site={site} source="portofolio" />
    </>
  );
}
