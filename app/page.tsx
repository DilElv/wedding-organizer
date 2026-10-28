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
  return <JavieraLanding profile={profile} />;
}
