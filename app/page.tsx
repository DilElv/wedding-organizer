import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { JAVIERA_DEFAULTS, JAVIERA_SLUG, javieraInclude } from "@/lib/javiera";
import { JavieraLanding } from "@/components/javiera-landing";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await prisma.companyProfile.findUnique({ where: { slug: JAVIERA_SLUG }, select: { brandName: true, seoTitle: true, seoDescription: true, ogImage: true } });
  const title = profile?.seoTitle || JAVIERA_DEFAULTS.seoTitle;
  const description = profile?.seoDescription || JAVIERA_DEFAULTS.seoDescription;
  return { title, description, openGraph: { title, description, images: profile?.ogImage ? [profile.ogImage] : undefined }, twitter: { card: "summary_large_image", title, description, images: profile?.ogImage ? [profile.ogImage] : undefined } };
}

export default async function Home() {
  const profile = await prisma.companyProfile.findUnique({ where: { slug: JAVIERA_SLUG }, include: javieraInclude });
  if (!profile) return <JavieraLanding profile={{ ...JAVIERA_DEFAULTS, logoUrl: null, heroImage: null, heroMobileImage: null, aboutImage: null, whatsappNumber: null, whatsappMessage: null, email: null, officeName: null, officeAddress: null, officeHours: null, mapsUrl: null, mapsEmbedUrl: null, services: [], values: [], packages: [], gallery: [], socials: [] }} />;
  if (!profile.isPublished) return <main className="grid min-h-screen place-items-center bg-[#3d080c] px-6 text-center text-[#fff3dc]"><div><p className="text-[10px] font-bold uppercase tracking-[.4em] text-[#e8cf9a]">{profile.brandName}</p><h1 className="font-display mt-5 text-5xl">Sedang Dipersiapkan</h1><p className="mt-4 max-w-md text-sm leading-7 text-[#f1dcb6]">Website kami sedang disempurnakan untuk menyambut cerita cinta berikutnya.</p></div></main>;
  const organization = { "@context": "https://schema.org", "@type": "ProfessionalService", name: profile.brandName, description: profile.seoDescription || JAVIERA_DEFAULTS.seoDescription, url: process.env.NEXT_PUBLIC_APP_URL, telephone: profile.whatsappNumber || undefined, email: profile.email || undefined, address: profile.officeAddress ? { "@type": "PostalAddress", streetAddress: profile.officeAddress } : undefined };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} /><JavieraLanding profile={profile} /></>;
}
