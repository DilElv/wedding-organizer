import type { MetadataRoute } from "next";
import { getSite } from "@/lib/javiera";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const site = await getSite();
  if (!site.isPublished) return [];
  const pages = site.menu.filter((item) => item.isVisible).map((item) => ({ url: `${base}${item.path === "/" ? "" : item.path}`, lastModified: site.updatedAt, priority: item.path === "/" ? 1 : 0.7 }));
  const services = site.services.map((s) => ({ url: `${base}/layanan/${s.slug}`, lastModified: site.updatedAt, priority: 0.6 }));
  const albums = site.albums.map((a) => ({ url: `${base}/galeri/${a.slug}`, lastModified: site.updatedAt, priority: 0.5 }));
  return [...pages, ...services, ...albums];
}
