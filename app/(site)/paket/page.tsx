import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { getSite, packageBenefits, packageBundles, toMatchPackage } from "@/lib/javiera";
import { CtaBand, PackageCard, PackagePrice, PageHero, SectionHead } from "@/components/site/blocks";
import { SearchList } from "@/components/site/search-list";
import { Faq } from "@/components/site/faq";
import { PackageFinder } from "@/components/site/package-finder";

export const metadata: Metadata = { title: "Paket & Harga", description: "Daftar paket wedding organizer dengan harga transparan dan tabel perbandingan manfaat." };

export default async function PackagesPage() {
  const site = await getSite();
  const packages = site.packages;
  const highlight = packages.findIndex((p) => p.isHighlighted);
  const lists = packages.map((p) => packageBenefits(p.benefits));
  const rows = Array.from(new Set(lists.flat()));

  return (
    <>
      <PageHero crumb="Paket & Harga" title="Harga jelas, tanpa kejutan di belakang" intro="Tanya langsung per paket lewat WhatsApp, atau biarkan kami menyarankan paket yang pas dengan budget Anda.">
        <a href="#cari-paket" className="btn-solid mt-8">Cari paket sesuai budget</a>
      </PageHero>

      <section data-bg="soft" className="section surface-soft">
        <div className="wrap">
          {packages.length === 0 ? (
            <p className="text-center text-ink/60">Daftar paket sedang disiapkan. Hubungi kami untuk penawaran khusus.</p>
          ) : (
            <SearchList label="Cari paket" placeholder="Cari paket, misalnya dekorasi, katering, atau intimate"
              empty="Tidak ada paket yang cocok. Coba kata lain, atau gunakan pencari paket sesuai budget di bawah."
              listClassName="mt-8 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3"
              entries={packages.map((item, i) => ({
                key: item.id,
                text: [item.title, item.badge, item.description, item.priceLabel, item.discountPercent ? `diskon promo ${item.discountPercent}%` : "", ...packageBenefits(item.benefits), ...packageBundles(item.bundles).flatMap((bundle) => [bundle.name, ...bundle.items])].filter(Boolean).join(" "),
                node: <PackageCard site={site} item={item} featured={highlight >= 0 ? i === highlight : false} />,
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

      {packages.length > 1 && rows.length > 0 && (
        <section data-bg="pearl" className="wrap section">
          <SectionHead title="Bandingkan paket" intro="Lihat sekilas apa yang termasuk di setiap paket." />
          <div className="reveal relative mt-10 overflow-x-auto rounded-[20px] border hairline bg-white sm:mt-14" tabIndex={0} role="region" aria-label="Tabel perbandingan paket">
            <table className="w-full min-w-[36rem] border-collapse text-left">
              <thead>
                <tr className="border-b hairline">
                  <th scope="col" className="sticky left-0 bg-white p-4 text-sm font-normal text-ink/55 sm:p-5">Termasuk</th>
                  {packages.map((p) => <th scope="col" key={p.id} className="display p-4 text-xl font-normal sm:p-5">{p.title}</th>)}
                </tr>
              </thead>
              <tbody className="border-b hairline">
                <tr>
                  <th scope="row" className="sticky left-0 bg-white p-4 text-[15px] font-normal sm:p-5">Harga</th>
                  {packages.map((p) => <td key={p.id} className="p-4 align-top sm:p-5"><PackagePrice item={p} size="sm" /></td>)}
                </tr>
              </tbody>
              <tbody>
                {rows.map((row) => (
                  <tr key={row} className="border-b hairline last:border-0">
                    <th scope="row" className="sticky left-0 bg-white p-4 text-[15px] font-normal sm:p-5">{row}</th>
                    {lists.map((list, c) => (
                      <td key={packages[c].id} className="p-4 sm:p-5">
                        {list.includes(row) ? <><Check className="text-gold-deep" size={20} aria-hidden /><span className="sr-only">Termasuk</span></> : <><Minus className="text-ink/20" size={20} aria-hidden /><span className="sr-only">Tidak termasuk</span></>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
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
