import Link from "next/link";
import { ArrowUpRight, Check, MessageCircle, Users } from "lucide-react";
import type { SiteData } from "@/lib/javiera";
import { packageBenefitGroups, packageBundles, packageChoices, whatsappLink } from "@/lib/javiera";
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
          <LeadForm source={source} packages={packageChoices(site.packages)} />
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

// Kartu paket ringkas: nama, harga, kapasitas, dan nama kelompok isi. Isi lengkap dibuka lewat PackageDetail.
export function PackageSummary({ item, featured, showCategory = true }: { item: PackageItem; featured: boolean; showCategory?: boolean }) {
  const groups = packageBenefitGroups(item.benefits).map((g) => g.category);
  const bundles = packageBundles(item.bundles).length;
  const muted = featured ? "text-pearl/60" : "text-ink/55";
  return (
    <span className={`flex h-full flex-col rounded-[24px] border p-6 text-left transition-[transform,box-shadow] duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_-24px_rgb(26_17_20/.45)] sm:p-7 ${featured ? "on-dark border-ink bg-ink text-pearl" : "border-ink/10 bg-white text-ink"}`}>
      <span className="flex flex-wrap items-center gap-2">
        {showCategory && item.category && <span className={`text-sm ${muted}`}>{item.category}</span>}
        {(item.badge || featured) && <span className={`rounded-full px-3 py-0.5 text-sm ${featured ? "bg-gold-soft text-ink" : "bg-ink text-pearl"}`}>{item.badge || "Paling dipilih"}</span>}
      </span>
      <span className="display mt-3 block text-[1.65rem] leading-tight">{item.title}</span>
      <span className="mt-5 block"><PackagePrice item={item} dark={featured} size="sm" /></span>
      {item.capacity ? <span className={`mt-3 flex items-center gap-2 text-[15px] ${muted}`}><Users size={16} aria-hidden />Hingga {item.capacity.toLocaleString("id-ID")} pax</span> : null}
      {groups.length > 0 && (
        <span className={`mt-5 block border-t pt-4 text-[15px] leading-relaxed ${featured ? "border-white/15 text-pearl/75" : "border-ink/10 text-ink/70"}`}>
          <span className="sr-only">Termasuk: </span>{groups.join(" · ")}{bundles > 0 ? ` · ${bundles} bundle tambahan` : ""}
        </span>
      )}
      <span className={`mt-auto flex items-center gap-1.5 pt-6 text-[15px] font-semibold ${featured ? "text-gold-soft" : "text-gold-deep"}`}>
        Lihat isi paket <ArrowUpRight size={17} aria-hidden />
      </span>
    </span>
  );
}

// Isi lengkap paket untuk jendela detail: kelompok manfaat sebagai daftar yang mudah dipindai.
export function PackageDetail({ site, item }: { site: Site; item: PackageItem }) {
  const groups = packageBenefitGroups(item.benefits);
  const bundles = packageBundles(item.bundles);
  const ask = wa(site, packageMessage(site, item));
  return (
    <div className="flex max-h-[92dvh] flex-col">
      <div className="overflow-y-auto overscroll-contain px-6 pb-8 pt-7 sm:px-10 sm:pt-9">
        <p className="flex flex-wrap items-center gap-2 pr-12 text-sm text-ink/55">
          {item.category && <span>{item.category}</span>}
          {item.badge && <span className="rounded-full bg-ink px-3 py-0.5 text-pearl">{item.badge}</span>}
        </p>
        <h2 className="mt-2 pr-12 text-balance text-[clamp(1.9rem,4vw,2.6rem)] leading-tight">{item.title}</h2>
        <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-3">
          <PackagePrice item={item} />
          {item.capacity ? <p className="flex items-center gap-2 pb-1 text-ink/65"><Users size={18} aria-hidden />Hingga {item.capacity.toLocaleString("id-ID")} pax</p> : null}
        </div>
        {item.description && <p className="mt-5 max-w-2xl text-pretty text-[17px] leading-relaxed text-ink/70">{item.description}</p>}
        {groups.length > 0 && (
          <div className="mt-8 grid gap-x-10 gap-y-7 border-t border-ink/10 pt-7 sm:grid-cols-2">
            {groups.map((group, gi) => (
              <section key={`${group.category}-${gi}`} className="min-w-0">
                <h3 className="text-[17px] font-semibold text-gold-deep">{group.category}</h3>
                <ul className="mt-3 space-y-2">
                  {group.items.map((benefit, i) => <li key={`${benefit}-${i}`} className="flex gap-2.5 text-[16px] leading-snug text-ink/85"><Check size={17} className="mt-0.5 shrink-0 text-gold-deep" aria-hidden />{benefit}</li>)}
                </ul>
              </section>
            ))}
          </div>
        )}
        {bundles.length > 0 && (
          <section className="mt-8 rounded-2xl border border-gold/30 bg-pearl/60 p-5">
            <h3 className="font-semibold">Bundle tambahan</h3>
            <ul className="mt-3 space-y-4">
              {bundles.map((bundle, bi) => (
                <li key={`${bundle.name}-${bi}`} className="border-t border-ink/10 pt-3 first:border-0 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="font-semibold">{bundle.name}</span>
                    <span className="tabular-nums">
                      {bundle.discountPercent > 0 && <s className="mr-2 text-ink/50">{formatRupiah(bundle.priceAmount)}</s>}
                      <strong>{formatRupiah(applyDiscount(bundle.priceAmount, bundle.discountPercent))}</strong>
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1 text-[15px] text-ink/75">
                    {bundle.items.map((benefit, i) => <li key={`${benefit}-${i}`} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0" aria-hidden />{benefit}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className="flex flex-col gap-3 border-t border-ink/10 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p className="text-sm text-ink/55">Isi paket bisa disesuaikan saat konsultasi.</p>
        {ask ? (
          <a href={ask} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className="btn-solid"><MessageCircle size={18} aria-hidden /> Tanya paket ini</a>
        ) : (
          <Link href="/kontak" className="btn-solid">Tanya paket ini</Link>
        )}
      </div>
    </div>
  );
}
