import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import type { SiteData } from "@/lib/javiera";
import { packageBenefitGroups, packageBundles, whatsappLink } from "@/lib/javiera";
import { applyDiscount, formatRupiah, priceOf } from "@/lib/money";
import { LeadForm } from "./lead-form";

export type Site = SiteData;
export type PackageItem = SiteData["packages"][number];

export const wa = (site: Site, message?: string | null) => whatsappLink(site.whatsappNumber, message || site.whatsappMessage);

// Pesan WhatsApp saat tamu bertanya tentang satu paket tertentu.
export function packageMessage(site: Site, item: PackageItem) {
  if (item.whatsappMessage?.trim()) return item.whatsappMessage;
  const view = priceOf(item);
  const amount = view.final ? formatRupiah(view.final) + (view.percent ? ` setelah diskon ${view.percent}%` : "") : view.legacy;
  const price = amount ? ` (${[item.priceLabel, amount].filter(Boolean).join(" ")})` : "";
  return `Halo ${site.brandName}, saya tertarik dengan paket ${item.title}${price}. Boleh minta penjelasan isi paket dan ketersediaan tanggalnya?`;
}

// Judul halaman dalam: terang dan lapang, judul besar, tanpa ornamen.
export function PageHero({ title, intro, crumb, children }: { title: string; intro?: string | null; crumb: string; children?: React.ReactNode }) {
  return (
    <section className="pb-12 pt-32 sm:pb-16 sm:pt-40 lg:pt-48">
      <div className="wrap" data-exit>
        <nav aria-label="Jejak halaman" className="text-sm text-ink/55">
          <Link href="/" className="inline-flex min-h-10 items-center hover:text-ink">Beranda</Link>
          <span aria-hidden className="mx-2">/</span>
          <span className="text-ink">{crumb}</span>
        </nav>
        <h1 className="rise mt-4 max-w-5xl text-balance text-[clamp(2.6rem,7.5vw,6.25rem)] leading-[1.06]">{title}</h1>
        {intro && <p className="rise-2 reveal mt-6 max-w-2xl text-pretty text-lg text-ink/70" style={{ ["--d" as string]: "250ms" }}>{intro}</p>}
        {children && <div className="rise-3 reveal" style={{ ["--d" as string]: "400ms" }}>{children}</div>}
      </div>
    </section>
  );
}

export function SectionHead({ title, intro, align = "left", dark = false, className = "" }: { title: string; intro?: string | null; align?: "left" | "center"; dark?: boolean; className?: string }) {
  return (
    <header className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
      <h2 className="text-balance text-[clamp(2.1rem,5vw,4rem)] leading-[1.02]">{title}</h2>
      {intro && <p className={`reveal mt-5 text-pretty text-lg ${dark ? "text-pearl/70" : "text-ink/65"}`} style={{ ["--d" as string]: "150ms" }}>{intro}</p>}
    </header>
  );
}

// Ajakan penutup halaman: kata-kata di kiri, formulir konsultasi bertahap di kanan.
export function CtaBand({ site, source }: { site: Site; source: string }) {
  const link = wa(site);
  return (
    <section data-bg="pearl">
      <div className="wrap section grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-20">
        <div className="lg:sticky lg:top-32">
          <h2 className="text-balance text-[clamp(2.4rem,5.5vw,4.6rem)] leading-[1]">{site.ctaTitle || "Ceritakan hari impian Anda"}</h2>
          <p className="reveal mt-5 max-w-md text-pretty text-lg text-ink/65">{site.ctaSubtitle || "Konsultasi pertama tanpa biaya. Kami balas lewat WhatsApp secepat mungkin."}</p>
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="reveal link-line mt-8">
              <MessageCircle size={18} aria-hidden /> Lebih suka langsung chat? Buka WhatsApp
            </a>
          )}
        </div>
        <div className="reveal" style={{ ["--d" as string]: "120ms" }}>
          <LeadForm source={source} packages={site.packages.map((item) => item.title)} />
        </div>
      </div>
    </section>
  );
}

// Harga paket: bila ada diskon, harga normal dicoret kecil di atas dan harga akhir tampil besar.
export function PackagePrice({ item, dark = false, size = "lg" }: { item: PackageItem; dark?: boolean; size?: "lg" | "sm" }) {
  const view = priceOf(item);
  const muted = dark ? "text-pearl/55" : "text-ink/55";
  const big = size === "lg" ? "text-[clamp(1.9rem,3.2vw,2.4rem)]" : "text-xl";
  return (
    <p>
      {item.priceLabel && <span className={`block text-sm ${muted}`}>{item.priceLabel}</span>}
      {view.percent > 0 && view.original != null && (
        <span className="mt-1 flex flex-wrap items-center gap-2">
          <s className={`text-base tabular-nums ${muted}`}><span className="sr-only">Harga normal </span>{formatRupiah(view.original)}</s>
          <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${dark ? "bg-gold-soft text-ink" : "bg-[#8f2f2a] text-white"}`}>Hemat {view.percent}%</span>
        </span>
      )}
      <span className={`display block ${big} leading-tight tabular-nums`}>
        {view.percent > 0 && <span className="sr-only">Harga setelah diskon </span>}
        {view.final != null ? formatRupiah(view.final) : view.legacy || "Sesuai kebutuhan"}
      </span>
    </p>
  );
}

export function PackageCard({ site, item, featured }: { site: Site; item: PackageItem; featured: boolean }) {
  const benefitGroups = packageBenefitGroups(item.benefits);
  const bundles = packageBundles(item.bundles);
  const ask = wa(site, packageMessage(site, item));
  return (
    <article className={`relative flex h-full flex-col rounded-[28px] p-7 sm:p-9 ${featured ? "on-dark bg-ink text-pearl" : "bg-white text-ink"}`}>
      {(item.badge || featured) && <p className={`mb-6 self-start rounded-full px-3.5 py-1 text-sm ${featured ? "bg-gold-soft text-ink" : "bg-ink text-pearl"}`}>{item.badge || "Paling dipilih"}</p>}
      <h3 className="text-[2rem] leading-tight">{item.title}</h3>
      {item.description && <p className={`mt-3 text-pretty ${featured ? "text-pearl/65" : "text-ink/65"}`}>{item.description}</p>}
      <div className={`mt-8 border-t pt-6 ${featured ? "border-white/15" : "border-ink/10"}`}>
        <PackagePrice item={item} dark={featured} />
      </div>
      <div className="mt-6 flex-1 space-y-4">
        {benefitGroups.map((group, groupIndex) => (
          <section key={`${group.category}-${groupIndex}`}>
            <h4 className={`text-sm font-semibold ${featured ? "text-gold-soft" : "text-ink"}`}>{group.category}</h4>
            <ul className="mt-2 space-y-2">
              {group.items.map((benefit, itemIndex) => <li key={`${benefit}-${itemIndex}`} className={`flex gap-3 ${featured ? "text-pearl/80" : "text-ink/80"}`}><Check size={18} className={`mt-0.5 shrink-0 ${featured ? "text-gold" : "text-gold-deep"}`} aria-hidden />{benefit}</li>)}
            </ul>
          </section>
        ))}
        {bundles.length > 0 && (
          <section className={`rounded-2xl border p-4 ${featured ? "border-white/15 bg-white/5" : "border-gold/30 bg-pearl/50"}`}>
            <h4 className="text-sm font-bold">Bundle tambahan</h4>
            <ul className="mt-3 space-y-4">
              {bundles.map((bundle, bundleIndex) => (
                <li key={`${bundle.name}-${bundleIndex}`} className="border-t border-current/10 pt-3 first:border-0 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="font-semibold">{bundle.name}</span>
                    <span className="text-sm tabular-nums">
                      {bundle.discountPercent > 0 && <><s className="mr-2 opacity-60">{formatRupiah(bundle.priceAmount)}</s><span className="sr-only">Harga setelah diskon </span></>}
                      <strong>{formatRupiah(applyDiscount(bundle.priceAmount, bundle.discountPercent))}</strong>
                      {bundle.discountPercent > 0 && <span className="ml-2 rounded-full bg-gold-soft px-2 py-0.5 text-xs font-semibold text-ink">Diskon {bundle.discountPercent}%</span>}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1 text-sm opacity-80">
                    {bundle.items.map((benefit, itemIndex) => <li key={`${benefit}-${itemIndex}`} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0" aria-hidden />{benefit}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {ask ? (
        <a href={ask} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className={`mt-9 w-full ${featured ? "btn-light" : "btn-solid"}`}>
          <MessageCircle size={18} aria-hidden /> Tanya paket ini
        </a>
      ) : (
        <Link href="/kontak" className={`mt-9 w-full ${featured ? "btn-light" : "btn-solid"}`}>Tanya paket ini</Link>
      )}
    </article>
  );
}
