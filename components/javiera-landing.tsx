"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarHeart, Check, ChevronLeft, ChevronRight, Globe2, Heart, Instagram, MapPin, Menu, MessageCircle, Sparkles, X } from "lucide-react";
import { packageBenefits, whatsappLink } from "@/lib/javiera";

type Profile = {
  brandName: string; logoUrl: string | null; heroImage: string | null; heroMobileImage: string | null; heroEyebrow: string | null; heroTitle: string | null; heroSubtitle: string | null; heroCtaLabel: string | null; heroSecondaryLabel: string | null;
  aboutTitle: string | null; aboutDescription: string | null; aboutImage: string | null; whatsappNumber: string | null; whatsappMessage: string | null; email: string | null; officeName: string | null; officeAddress: string | null; officeHours: string | null; mapsUrl: string | null; mapsEmbedUrl: string | null;
  services: { id: string; title: string; description: string; imageUrl: string | null; ctaLabel: string | null; whatsappMessage: string | null }[];
  values: { id: string; title: string; description: string; icon: string | null }[];
  packages: { id: string; title: string; price: string | null; priceLabel: string | null; description: string | null; benefits: unknown; badge: string | null; coverImage: string | null; whatsappMessage: string | null; isHighlighted: boolean }[];
  gallery: { id: string; imageUrl: string; caption: string | null; altText: string | null; category: string | null }[];
  socials: { id: string; platform: string; url: string }[];
};

const socialIcon = (platform: string) => platform.toLowerCase().includes("instagram") ? Instagram : Globe2;

export function JavieraLanding({ profile }: { profile: Profile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const wa = whatsappLink(profile.whatsappNumber, profile.whatsappMessage);
  const activeImage = lightbox === null ? null : profile.gallery[lightbox];

  useEffect(() => {
    if (lightbox === null) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") setLightbox((current) => current === null ? null : (current + 1) % profile.gallery.length);
      if (event.key === "ArrowLeft") setLightbox((current) => current === null ? null : (current - 1 + profile.gallery.length) % profile.gallery.length);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [lightbox, profile.gallery.length]);

  const go = (href: string) => { setMenuOpen(false); document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }); };
  const primaryHref = wa || "#contact";

  return <main className="min-h-screen overflow-x-hidden bg-[#fcf7ee] text-[#2c1614]">
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-[#c9a86a]/20 bg-[#fcf7ee]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:h-20 lg:px-8">
        <a href="#home" className="flex items-center gap-2.5" aria-label={`${profile.brandName} beranda`}>
          {profile.logoUrl ? <img src={profile.logoUrl} alt={profile.brandName} className="h-9 w-9 rounded-full object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-full border border-[#c9a86a] bg-[#3d080c] text-[#e8cf9a]"><Heart size={16} fill="currentColor" /></span>}
          <span className="font-display text-xl tracking-wide text-[#4a0b12]">{profile.brandName}</span>
        </a>
        <div className="hidden items-center gap-7 text-xs font-semibold uppercase tracking-[.16em] text-[#6f554c] lg:flex">
          {[['#about','Tentang'],['#services','Layanan'],['#packages','Paket'],['#gallery','Galeri'],['#contact','Kontak']].map(([href,label]) => <button key={href} onClick={() => go(href)} className="transition hover:text-[#a8781c]">{label}</button>)}
        </div>
        <a href={primaryHref} target={wa ? "_blank" : undefined} rel="noreferrer" className="hidden rounded-full bg-[#4a0b12] px-5 py-3 text-[11px] font-semibold uppercase tracking-[.17em] text-[#f8e3b4] transition hover:bg-[#650f15] lg:inline-flex">Konsultasi</a>
        <button onClick={() => setMenuOpen((value) => !value)} className="grid h-10 w-10 place-items-center rounded-full border border-[#c9a86a]/45 text-[#4a0b12] lg:hidden" aria-label="Buka navigasi">{menuOpen ? <X size={18} /> : <Menu size={19} />}</button>
      </div>
      {menuOpen && <div className="border-t border-[#c9a86a]/20 bg-[#fcf7ee] px-5 py-4 lg:hidden"><div className="grid gap-1">{[['#about','Tentang Kami'],['#services','Layanan'],['#packages','Paket'],['#gallery','Galeri'],['#contact','Kontak']].map(([href,label]) => <button key={href} onClick={() => go(href)} className="rounded-xl px-3 py-3 text-left text-sm font-medium text-[#4a0b12] hover:bg-[#f1e3cd]">{label}</button>)}</div></div>}
    </nav>

    <section id="home" className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#3d080c] pt-16 text-[#fff6e5]">
      {(profile.heroImage || profile.heroMobileImage) && <picture className="absolute inset-0 -z-20"><source media="(max-width: 640px)" srcSet={profile.heroMobileImage || profile.heroImage || ""} /><img src={profile.heroImage || profile.heroMobileImage || ""} alt="Momen pernikahan Javiera Wedding" className="h-full w-full object-cover" /></picture>}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(35,4,7,.32),rgba(44,5,9,.6)_45%,rgba(38,4,7,.96)_100%)]" />
      <div className="pointer-events-none absolute inset-5 border border-[#d9b56a]/55 sm:inset-8" />
      <div className="mx-auto w-full max-w-7xl px-6 pb-14 pt-28 sm:px-10 sm:pb-20 lg:px-12 lg:pb-28">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.42em] text-[#e8cf9a]"><Sparkles size={14} /> {profile.heroEyebrow || profile.brandName}</p>
          <h1 className="font-display mt-6 max-w-3xl text-balance text-[clamp(3rem,10vw,6.5rem)] leading-[.92] text-[#fff3dc]">{profile.heroTitle}</h1>
          {profile.heroSubtitle && <p className="mt-6 max-w-xl text-base leading-8 text-[#f1dcb6] sm:text-lg">{profile.heroSubtitle}</p>}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href={primaryHref} target={wa ? "_blank" : undefined} rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d9b56a] px-6 py-4 text-[11px] font-bold uppercase tracking-[.18em] text-[#3d080c] transition hover:bg-[#ebd197]">{profile.heroCtaLabel || "Konsultasi Sekarang"} <ArrowRight size={16} /></a>
            <button onClick={() => go("#gallery")} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d9b56a]/65 px-6 py-4 text-[11px] font-bold uppercase tracking-[.18em] text-[#f8e3b4] transition hover:bg-white/10">{profile.heroSecondaryLabel || "Lihat Galeri"}</button>
          </div>
        </div>
      </div>
      <div className="absolute bottom-7 right-8 hidden items-center gap-3 text-[10px] uppercase tracking-[.28em] text-[#e8cf9a]/70 sm:flex"><span className="h-px w-16 bg-[#d9b56a]/50" /> Crafted with devotion</div>
    </section>

    <section id="about" className="scroll-mt-16 px-5 py-20 sm:py-28"><div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.88fr_1.12fr] lg:items-center lg:gap-16">
      <div className="relative mx-auto w-full max-w-md"><div className="absolute -inset-3 border border-[#c9a86a]/35" />{profile.aboutImage ? <img src={profile.aboutImage} alt="Tentang Javiera Wedding" className="relative aspect-[4/5] w-full object-cover" /> : <div className="relative grid aspect-[4/5] place-items-center bg-[radial-gradient(circle_at_35%_30%,#e8cf9a,#6a1719_50%,#2c090c)] p-8 text-center text-[#f8e3b4]"><CalendarHeart size={40} /><p className="font-display mt-4 text-4xl leading-none">Every love<br />has a story.</p></div>}</div>
      <div><Eyebrow>THE JAVIERA WAY</Eyebrow><h2 className="font-display mt-4 text-4xl leading-tight text-[#4a0b12] sm:text-5xl">{profile.aboutTitle || "Tentang Javiera Wedding"}</h2><p className="mt-6 whitespace-pre-line text-base leading-8 text-[#765d52]">{profile.aboutDescription}</p>{profile.values.length > 0 && <div className="mt-9 grid gap-3 sm:grid-cols-2">{profile.values.map((value) => <article key={value.id} className="rounded-2xl border border-[#d9b56a]/35 bg-white/45 p-5"><Heart size={18} className="text-[#a8781c]" fill="currentColor" /><h3 className="mt-4 font-display text-2xl text-[#4a0b12]">{value.title}</h3><p className="mt-2 text-sm leading-6 text-[#765d52]">{value.description}</p></article>)}</div>}</div>
    </div></section>

    {profile.services.length > 0 && <section id="services" className="scroll-mt-16 bg-[#f1e3cd] px-5 py-20 sm:py-28"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="OUR SERVICES" title="Setiap detail, untuk hari yang istimewa." text="Pilih bentuk dukungan yang paling sesuai dengan perayaan cinta Anda." /><div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{profile.services.map((service) => <article key={service.id} className="group overflow-hidden bg-[#fcf7ee] shadow-sm"><div className="aspect-[4/3] overflow-hidden bg-[#4a0b12]">{service.imageUrl ? <img src={service.imageUrl} alt={service.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-[#e8cf9a]"><CalendarHeart size={34} /></div>}</div><div className="p-6"><h3 className="font-display text-3xl text-[#4a0b12]">{service.title}</h3><p className="mt-3 text-sm leading-7 text-[#765d52]">{service.description}</p>{wa && <a href={whatsappLink(profile.whatsappNumber, service.whatsappMessage || profile.whatsappMessage) || primaryHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.18em] text-[#9c6f1c]">{service.ctaLabel || "Konsultasikan layanan"} <ArrowRight size={14} /></a>}</div></article>)}</div></div></section>}

    {profile.packages.length > 0 && <section id="packages" className="scroll-mt-16 px-5 py-20 sm:py-28"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="WEDDING PACKAGES" title="Paket yang dapat tumbuh bersama impian Anda." text="Setiap paket dapat disesuaikan melalui konsultasi personal dengan tim Javiera." /><div className="mt-12 grid gap-5 lg:grid-cols-3">{profile.packages.map((item) => <article key={item.id} className={`relative overflow-hidden border p-7 ${item.isHighlighted ? "border-[#c9a86a] bg-[#4a0b12] text-[#fff3dc] shadow-xl shadow-[#4a0b12]/15" : "border-[#d9b56a]/45 bg-white/55 text-[#3d080c]"}`}>
      {item.badge && <span className={`absolute right-5 top-5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${item.isHighlighted ? "bg-[#d9b56a] text-[#3d080c]" : "bg-[#f1e3cd] text-[#8b651c]"}`}>{item.badge}</span>}
      {item.coverImage && <img src={item.coverImage} alt={item.title} className="-mx-7 -mt-7 mb-7 aspect-[16/8] w-[calc(100%+3.5rem)] object-cover" />}<p className={`text-[10px] font-bold uppercase tracking-[.28em] ${item.isHighlighted ? "text-[#e8cf9a]" : "text-[#a8781c]"}`}>{item.priceLabel || "Wedding Package"}</p><h3 className="font-display mt-3 text-4xl">{item.title}</h3>{item.price && <p className={`mt-4 font-display text-3xl ${item.isHighlighted ? "text-[#e8cf9a]" : "text-[#4a0b12]"}`}>{item.price}</p>}{item.description && <p className={`mt-4 text-sm leading-7 ${item.isHighlighted ? "text-[#f1dcb6]" : "text-[#765d52]"}`}>{item.description}</p>}<ul className="mt-6 space-y-3">{packageBenefits(item.benefits).map((benefit) => <li key={benefit} className="flex gap-2 text-sm"><Check size={17} className={`mt-0.5 shrink-0 ${item.isHighlighted ? "text-[#e8cf9a]" : "text-[#a8781c]"}`} />{benefit}</li>)}</ul>{wa && <a href={whatsappLink(profile.whatsappNumber, item.whatsappMessage || profile.whatsappMessage) || primaryHref} target="_blank" rel="noreferrer" className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-[11px] font-bold uppercase tracking-[.16em] ${item.isHighlighted ? "bg-[#d9b56a] text-[#3d080c]" : "border border-[#c9a86a] text-[#4a0b12]"}`}>Tanya paket ini <ArrowRight size={15} /></a>}</article>)}</div></div></section>}

    {profile.gallery.length > 0 && <section id="gallery" className="scroll-mt-16 bg-[#3d080c] px-5 py-20 text-[#fff3dc] sm:py-28"><div className="mx-auto max-w-7xl"><SectionHeading dark eyebrow="JAVIERA MOMENTS" title="Cerita cinta yang kami abadikan." text="Setiap momen dirancang untuk terus dikenang." /><div className="mt-12 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[210px] sm:grid-cols-4 sm:gap-4">{profile.gallery.map((image,index) => <button key={image.id} onClick={() => setLightbox(index)} className={`group relative overflow-hidden ${index === 0 ? "col-span-2 row-span-2" : ""} ${index === 5 ? "sm:col-span-2" : ""}`}><img src={image.imageUrl} alt={image.altText || image.caption || "Galeri Javiera Wedding"} loading={index < 3 ? "eager" : "lazy"} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /><span className="absolute inset-0 bg-[#3d080c]/0 transition group-hover:bg-[#3d080c]/25" /></button>)}</div></div></section>}

    <section id="contact" className="scroll-mt-16 px-5 py-20 sm:py-28"><div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.05fr_.95fr]"><div className="bg-[#f1e3cd] p-7 sm:p-10"><Eyebrow>BEGIN YOUR STORY</Eyebrow><h2 className="font-display mt-4 text-4xl leading-tight text-[#4a0b12] sm:text-5xl">Mari mulai merencanakan hari yang akan selalu dikenang.</h2><p className="mt-5 text-sm leading-7 text-[#765d52]">Ceritakan perayaan impian Anda. Tim Javiera Wedding akan membantu menemukan bentuk terbaik untuk setiap detailnya.</p>{wa && <a href={wa} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#4a0b12] px-6 py-4 text-[11px] font-bold uppercase tracking-[.18em] text-[#f8e3b4]"><MessageCircle size={17} /> Konsultasi via WhatsApp</a>}</div><div className="border border-[#d9b56a]/45 bg-white/55 p-7 sm:p-10"><p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#a8781c]">Visit & Contact</p>{profile.officeName && <h3 className="font-display mt-4 text-3xl text-[#4a0b12]">{profile.officeName}</h3>}{profile.officeAddress && <p className="mt-4 flex gap-3 whitespace-pre-line text-sm leading-7 text-[#765d52]"><MapPin size={18} className="mt-1 shrink-0 text-[#a8781c]" />{profile.officeAddress}</p>}{profile.officeHours && <p className="mt-4 border-t border-[#d9b56a]/30 pt-4 text-sm leading-7 text-[#765d52]">{profile.officeHours}</p>}{profile.email && <a href={`mailto:${profile.email}`} className="mt-4 block text-sm font-semibold text-[#4a0b12]">{profile.email}</a>}{profile.mapsUrl && <a href={profile.mapsUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#9c6f1c]">Buka Google Maps <ArrowRight size={14} /></a>}{profile.mapsEmbedUrl && <iframe src={profile.mapsEmbedUrl} title={`Lokasi ${profile.officeName || profile.brandName}`} loading="lazy" className="mt-6 aspect-video w-full border-0" referrerPolicy="no-referrer-when-downgrade" />}</div></div></section>

    <footer className="bg-[#27070a] px-5 py-12 text-[#f1dcb6]"><div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-display text-3xl text-[#fff3dc]">{profile.brandName}</p><p className="mt-3 max-w-md text-sm leading-7 text-[#e8cf9a]/70">Merancang perayaan cinta yang elegan, personal, dan penuh makna.</p></div><div className="flex flex-wrap items-center gap-3">{profile.socials.map((social) => { const Icon = socialIcon(social.platform); return <a key={social.id} href={social.url} target="_blank" rel="noreferrer" title={social.platform} className="grid h-10 w-10 place-items-center rounded-full border border-[#d9b56a]/35 text-[#e8cf9a] hover:bg-[#d9b56a] hover:text-[#3d080c]"><Icon size={18} /></a>; })}{wa && <a href={wa} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full border border-[#d9b56a]/35 text-[#e8cf9a] hover:bg-[#d9b56a] hover:text-[#3d080c]"><MessageCircle size={18} /></a>}</div></div><p className="mx-auto mt-10 max-w-7xl border-t border-[#d9b56a]/15 pt-6 text-[10px] uppercase tracking-[.2em] text-[#e8cf9a]/45">© {new Date().getFullYear()} {profile.brandName}. All rights reserved.</p></footer>
    {wa && <a href={wa} target="_blank" rel="noreferrer" aria-label="Konsultasi via WhatsApp" className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#4a0b12] text-[#f8e3b4] shadow-xl shadow-[#3d080c]/30 transition hover:scale-105"><MessageCircle size={23} /></a>}
    {activeImage && <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}><button onClick={() => setLightbox(null)} className="absolute right-5 top-5 rounded-full border border-white/25 p-2 text-white" aria-label="Tutup"><X size={20} /></button><button onClick={(event) => { event.stopPropagation(); setLightbox((current) => current === null ? null : (current - 1 + profile.gallery.length) % profile.gallery.length); }} className="absolute left-3 rounded-full border border-white/25 p-2 text-white"><ChevronLeft size={22} /></button><img src={activeImage.imageUrl} alt={activeImage.altText || activeImage.caption || "Galeri Javiera Wedding"} className="max-h-[86svh] max-w-full object-contain" onClick={(event) => event.stopPropagation()} /><button onClick={(event) => { event.stopPropagation(); setLightbox((current) => current === null ? null : (current + 1) % profile.gallery.length); }} className="absolute right-3 rounded-full border border-white/25 p-2 text-white"><ChevronRight size={22} /></button></div>}
  </main>;
}

function Eyebrow({ children }: { children: React.ReactNode }) { return <p className="text-[10px] font-bold uppercase tracking-[.35em] text-[#a8781c]">{children}</p>; }
function SectionHeading({ eyebrow, title, text, dark = false }: { eyebrow: string; title: string; text?: string; dark?: boolean }) { return <div className="mx-auto max-w-2xl text-center"><p className={`text-[10px] font-bold uppercase tracking-[.35em] ${dark ? "text-[#e8cf9a]" : "text-[#a8781c]"}`}>{eyebrow}</p><h2 className={`font-display mt-4 text-4xl leading-tight sm:text-5xl ${dark ? "text-[#fff3dc]" : "text-[#4a0b12]"}`}>{title}</h2><span className={`mx-auto mt-5 block h-px w-20 ${dark ? "bg-[#d9b56a]/60" : "bg-[#c9a86a]"}`} />{text && <p className={`mt-5 text-sm leading-7 ${dark ? "text-[#e8cf9a]/75" : "text-[#765d52]"}`}>{text}</p>}</div>; }
