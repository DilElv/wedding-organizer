import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/javiera";
import { formatRupiah } from "@/lib/money";
import { Photo } from "@/components/site/art";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { SearchList } from "@/components/site/search-list";

export const metadata: Metadata = { title: "Layanan", description: "Layanan wedding organizer lengkap, dari perencanaan, dekorasi, hingga koordinasi hari pernikahan." };

export default async function ServicesPage() {
  const site = await getSite();
  return (
    <>
      <PageHero crumb="Layanan" title="Layanan yang menyentuh setiap detail" intro="Pilih satu layanan untuk melihat isi lengkapnya, atau serahkan seluruh persiapan pernikahan kepada tim kami." />

      <section data-bg="pearl" className="wrap pb-20 sm:pb-28">
        {site.services.length === 0 ? (
          <p className="text-center text-ink/60">Daftar layanan sedang disiapkan.</p>
        ) : (
          <SearchList label="Cari layanan" placeholder="Cari layanan, misalnya dekorasi atau MUA"
            empty="Layanan yang dicari belum ada. Coba kata lain, atau tanyakan langsung lewat WhatsApp."
            listClassName="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            entries={site.services.map((service) => ({
              key: service.id,
              text: [service.title, service.description, service.priceLabel, ...service.features].filter(Boolean).join(" "),
              node: (
                <Link href={`/layanan/${service.slug}`} className="group flex h-full flex-col" data-cursor="Lihat">
                  <Photo src={service.imageUrl} alt={service.title} className="aspect-[4/3] rounded-[22px]" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <h2 className="text-[1.6rem] leading-snug">{service.title}</h2>
                    <span aria-hidden className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-pearl"><ArrowUpRight size={18} /></span>
                  </div>
                  <p className="mt-2 text-pretty text-ink/65">{service.description}</p>
                  {service.priceAmount ? (
                    <p className="mt-4 text-ink/80"><span className="text-sm text-ink/55">{service.priceLabel || "Mulai dari"} </span><span className="font-semibold tabular-nums">{formatRupiah(service.priceAmount)}</span></p>
                  ) : null}
                </Link>
              ),
            }))} />
        )}
      </section>

      <CtaBand site={site} source="layanan" />
    </>
  );
}
