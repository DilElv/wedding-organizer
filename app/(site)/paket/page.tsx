import type { Metadata } from "next";
import { getSite, packageBenefits, packageBundles, toMatchPackage } from "@/lib/javiera";
import { CtaBand, PackageDetail, PackageSummary, PageHero, SectionHead, type PackageItem } from "@/components/site/blocks";
import { Faq } from "@/components/site/faq";
import { PackageBrowser } from "@/components/site/package-browser";
import { PackageFinder } from "@/components/site/package-finder";

export const metadata: Metadata = { title: "Paket & Harga", description: "Daftar paket wedding organizer per kategori dengan harga transparan. Klik paket untuk melihat isi lengkapnya." };

// Teks yang bisa dicari untuk satu paket: judul, kategori, keterangan, isi, dan bundle.
const searchText = (item: PackageItem) => [item.badge, item.description, item.priceLabel, item.capacity ? `${item.capacity} pax` : "",
  item.discountPercent ? `diskon promo ${item.discountPercent}%` : "", ...packageBenefits(item.benefits),
  ...packageBundles(item.bundles).flatMap((bundle) => [bundle.name, ...bundle.items])].filter(Boolean).join(" ");

export default async function PackagesPage() {
  const site = await getSite();
  const packages = site.packages;
  const categorized = packages.some((p) => p.category?.trim());

  return (
    <>
      <PageHero crumb="Paket & Harga" title="Harga jelas, tanpa kejutan di belakang" intro="Pilih kategori atau cari paket, lalu klik paket untuk melihat isi lengkapnya. Bisa juga minta saran paket sesuai budget.">
        <a href="#cari-paket" className="btn-solid mt-8">Cari paket sesuai budget</a>
      </PageHero>

      <section data-bg="soft" className="section surface-soft">
        <div className="wrap">
          {packages.length === 0 ? (
            <p className="text-center text-ink/60">Daftar paket sedang disiapkan. Hubungi kami untuk penawaran khusus.</p>
          ) : (
            <PackageBrowser entries={packages.map((item) => ({
              id: item.id, slug: item.slug, title: item.title, category: item.category, text: searchText(item),
              card: <PackageSummary item={item} featured={item.isHighlighted} showCategory={!categorized} />,
              detail: <PackageDetail site={site} item={item} />,
            }))} />
          )}
        </div>
      </section>

      {packages.length > 0 && (
        <section data-bg="blush" id="cari-paket" className="section scroll-mt-16 surface-blush">
          <div className="wrap">
            <SectionHead title="Cari paket sesuai budget" intro="Isi budget, jumlah tamu, dan kebutuhan Anda. Kami sarankan paket yang paling pas, lalu admin melanjutkan lewat WhatsApp." />
            <div className="reveal mt-10 sm:mt-14">
              <PackageFinder packages={packages.map(toMatchPackage)} />
            </div>
          </div>
        </section>
      )}

      {site.faqs.length > 0 && (
        <section data-bg="soft" className="section surface-soft">
          <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
            <SectionHead title="Pertanyaan seputar paket" className="lg:sticky lg:top-32 lg:self-start" />
            <Faq items={site.faqs.slice(0, 6)} />
          </div>
        </section>
      )}

      <CtaBand site={site} source="paket" />
    </>
  );
}
