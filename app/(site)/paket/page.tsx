import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { getSite, packageBenefits } from "@/lib/javiera";
import { CtaBand, PackageCard, PageHero, SectionHead } from "@/components/site/blocks";
import { Faq } from "@/components/site/faq";

export const metadata: Metadata = { title: "Paket & Harga", description: "Daftar paket wedding organizer dengan harga transparan dan tabel perbandingan manfaat." };

export default async function PackagesPage() {
  const site = await getSite();
  const packages = site.packages;
  const highlight = packages.findIndex((p) => p.isHighlighted);
  const lists = packages.map((p) => packageBenefits(p.benefits));
  const rows = Array.from(new Set(lists.flat()));

  return (
    <>
      <PageHero crumb="Paket & Harga" title="Harga jelas, tanpa kejutan di belakang" intro="Pilih paket yang paling mendekati kebutuhan Anda. Semua dapat disesuaikan setelah konsultasi." />

      <section className="relative isolate overflow-hidden bg-ink py-20 text-pearl sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgb(200_162_90/.18),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          {packages.length === 0 ? (
            <p className="text-center text-pearl/70">Daftar paket sedang disiapkan. Hubungi kami untuk penawaran khusus.</p>
          ) : (
            <div className="grid items-stretch gap-8 pt-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
              {packages.map((item, i) => (
                <PackageCard key={item.id} site={site} item={item} featured={highlight >= 0 ? i === highlight : false} />
              ))}
            </div>
          )}
        </div>
      </section>

      {packages.length > 1 && rows.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
          <SectionHead title="Bandingkan paket" intro="Lihat sekilas apa yang termasuk di setiap paket." />
          <div className="relative mt-12 overflow-x-auto rounded-2xl border hairline" tabIndex={0} role="region" aria-label="Tabel perbandingan paket">
            <table className="w-full min-w-[40rem] border-collapse text-left">
              <thead>
                <tr className="bg-ink text-pearl">
                  <th scope="col" className="sticky left-0 bg-ink p-4 font-medium sm:p-5">Manfaat</th>
                  {packages.map((p) => <th scope="col" key={p.id} className="p-4 font-sdisplay text-xl font-normal text-gold-soft sm:p-5">{p.title}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={row} className={r % 2 ? "bg-pearl-2" : "bg-white"}>
                    <th scope="row" className={`sticky left-0 p-4 text-sm font-normal sm:p-5 sm:text-base ${r % 2 ? "bg-pearl-2" : "bg-white"}`}>{row}</th>
                    {lists.map((list, c) => (
                      <td key={packages[c].id} className="p-4 sm:p-5">
                        {list.includes(row) ? <><Check className="text-gold-deep" size={20} aria-hidden /><span className="sr-only">Termasuk</span></> : <><Minus className="text-ink/25" size={20} aria-hidden /><span className="sr-only">Tidak termasuk</span></>}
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
        <section className="bg-pearl-2 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5">
            <SectionHead align="center" title="Pertanyaan seputar paket" />
            <div className="mt-12"><Faq items={site.faqs.slice(0, 5)} /></div>
          </div>
        </section>
      )}

      <CtaBand site={site} source="paket" />
    </>
  );
}
