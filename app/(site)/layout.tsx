import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { JAVIERA_DEFAULTS, getSite, text, whatsappLink } from "@/lib/javiera";
import { SiteNav } from "@/components/site/nav";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppFab, type WaTopic } from "@/components/site/sticky-cta";
import { SiteMotion } from "@/components/site/motion";
import { Track } from "@/components/track";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const title = text(site.seoTitle, JAVIERA_DEFAULTS.seoTitle);
  const description = text(site.seoDescription, JAVIERA_DEFAULTS.seoDescription);
  const images = site.ogImage ? [site.ogImage] : undefined;
  return {
    title: { default: title, template: `%s | ${site.brandName}` },
    description,
    openGraph: { type: "website", locale: "id_ID", siteName: site.brandName, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// Skrip kecil sebelum konten: aktifkan mesin gerak, tirai pembuka sekali per sesi,
// dan cadangan: bila mesin gerak belum siap dalam 5 detik, konten ditampilkan tanpa animasi.
const MOTION_BOOT = `(function(){var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('js-motion');try{if(!sessionStorage.getItem('jw-intro')){d.classList.add('intro-play');sessionStorage.setItem('jw-intro','1');setTimeout(function(){d.classList.remove('intro-play')},2600)}}catch(e){}setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.add('motion-failed')},5000)})()`;

// Pertanyaan siap kirim untuk tombol chat melayang.
function waTopics(number: string | null, brand: string): WaTopic[] {
  const hello = `Halo ${brand},`;
  return [
    { label: "Tanya harga dan isi paket", text: `${hello} saya ingin tahu harga dan isi paket wedding yang tersedia.` },
    { label: "Cek ketersediaan tanggal", text: `${hello} apakah tanggal [isi tanggal] masih tersedia untuk acara pernikahan kami?` },
    { label: "Konsultasi konsep pernikahan", text: `${hello} saya ingin konsultasi konsep pernikahan. Kapan bisa dijadwalkan?` },
    { label: "Pertanyaan lain", text: `${hello} saya ingin bertanya.` },
  ].flatMap((topic) => {
    const href = whatsappLink(number, topic.text);
    return href ? [{ label: topic.label, href }] : [];
  });
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  const session = await getSession();
  const draft = !site.isPublished;
  // Logo dari dashboard bila diunggah; bila kosong pakai logo emas Javiera bawaan.
  const logo = site.logoUrl || "/brand/logo-javiera.png";
  if (draft && !session) {
    return (
      <main className="site on-dark grid min-h-screen place-items-center bg-ink px-6 text-center text-pearl">
        <div>
          <img src={logo} alt={site.brandName} className="mx-auto h-20 w-auto" />
          <h1 className="mt-4 text-3xl">Segera hadir</h1>
          <p className="mt-3 text-pearl/70">Website sedang kami siapkan dengan sepenuh hati.</p>
        </div>
      </main>
    );
  }
  const [first, ...rest] = site.brandName.split(" ");
  const wa = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  const items = site.menu.filter((item) => item.isVisible).map((item) => ({ label: item.label, path: item.path }));
  return (
    <div className="site min-h-screen bg-pearl text-ink">
      {/* Dipasang sebelum konten tampil supaya animasi masuk tidak berkedip. Tirai pembuka hanya sekali per sesi. */}
      <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT }} />
      <div className="intro" aria-hidden><span><img src={logo} alt="" className="h-16 w-auto sm:h-20" /></span></div>
      {draft && <p className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-6rem)] rounded-full bg-gold px-4 py-2 text-sm font-medium text-ink shadow-lg">Draft: belum tayang untuk publik</p>}
      <SiteNav items={items} brandFirst={first} brandRest={rest.join(" ") || "Wedding Organizer"} logoUrl={logo} whatsapp={wa} />
      <main id="isi" className="site-main">{children}</main>
      <SiteFooter site={site} />
      <WhatsAppFab topics={waTopics(site.whatsappNumber, site.brandName)} />
      <SiteMotion />
      <Track />
    </div>
  );
}
