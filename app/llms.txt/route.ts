// llms.txt: ringkasan situs untuk crawler AI (ChatGPT, Perplexity, Google AI Overviews, Claude, dll).
// Konvensi https://llmstxt.org — teks biasa, dibaca langsung tanpa JS.
import { getSite, text, whatsappLink, JAVIERA_DEFAULTS } from "@/lib/javiera";

export const dynamic = "force-dynamic";

export async function GET() {
  const site = await getSite();
  if (!site.isPublished) return new Response("", { status: 404 });

  const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const title = text(site.seoTitle, JAVIERA_DEFAULTS.seoTitle);
  const description = text(site.seoDescription, JAVIERA_DEFAULTS.seoDescription);
  const about = text(site.aboutDescription, JAVIERA_DEFAULTS.aboutDescription);

  const services = site.services.map((s) => `- ${s.title}`).join("\n");
  const packages = site.packages.map((p) => `- ${p.category ? `${p.category}: ` : ""}${p.title}${p.price ? ` (${p.price})` : ""}`).join("\n");
  const pages = site.menu
    .filter((m) => m.isVisible)
    .map((m) => `- [${m.label}](${base}${m.path === "/" ? "" : m.path})`)
    .join("\n");

  const body = `# ${site.brandName}

> ${description}

${about}

## Layanan
${services || "- (belum diisi)"}

## Paket
${packages || "- (belum diisi)"}

## Halaman
${pages}

## Kontak
${whatsappLink(site.whatsappNumber) ? `WhatsApp: ${whatsappLink(site.whatsappNumber)}` : "(nomor WhatsApp belum diisi)"}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
