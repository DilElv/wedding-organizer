import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { JAVIERA_DEFAULTS, getSite, text, whatsappLink } from "@/lib/javiera";
import { SiteNav } from "@/components/site/nav";
import { SiteFooter } from "@/components/site/footer";
import { StickyCta } from "@/components/site/sticky-cta";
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

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  const session = await getSession();
  const draft = !site.isPublished;
  if (draft && !session) {
    return (
      <main className="site grid min-h-screen place-items-center bg-ink px-6 text-center text-pearl">
        <div>
          <p className="font-sscript text-6xl text-gold">{site.brandName.split(" ")[0]}</p>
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
      {draft && <p className="bg-gold px-4 py-2 text-center text-sm font-semibold text-ink">Pratinjau draft. Website belum tayang untuk publik.</p>}
      <SiteNav items={items} brandFirst={first} brandRest={rest.join(" ") || "Wedding Organizer"} logoUrl={site.logoUrl} whatsapp={wa} />
      <main id="isi">{children}</main>
      <SiteFooter site={site} />
      <StickyCta whatsapp={wa} />
      <Track />
    </div>
  );
}
