import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/access";
import { ensureJavieraProfile } from "@/lib/javiera";
import { PageHeader } from "@/components/ui/kit";
import { WebsiteTabs, type WebsiteTab } from "@/components/admin/website-tabs";

export const dynamic = "force-dynamic";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();
  if (user.role !== "ADMIN") redirect("/dashboard");
  const profile = await ensureJavieraProfile();
  const newLeads = await prisma.leadInquiry.count({ where: { profileId: profile.id, status: "NEW" } });
  const tabs: WebsiteTab[] = [
    { slug: "beranda", label: "Beranda" },
    { slug: "tentang", label: "Tentang" },
    { slug: "layanan", label: "Layanan" },
    { slug: "paket", label: "Paket & Harga" },
    { slug: "portofolio", label: "Portofolio" },
    { slug: "galeri", label: "Galeri" },
    { slug: "testimoni", label: "Testimoni" },
    { slug: "faq", label: "FAQ" },
    { slug: "kontak", label: "Kontak" },
    { slug: "pengaturan", label: "Menu & SEO" },
    { slug: "pesan-masuk", label: "Pesan Masuk", badge: newLeads },
  ];
  return (
    <>
      <PageHeader title="Website Javiera Wedding" description="Ubah isi website publik. Perubahan langsung tampil setelah disimpan." actions={<Link href="/" target="_blank" className="btn-secondary"><ExternalLink size={16} /> Lihat website</Link>} />
      <WebsiteTabs tabs={tabs} />
      <div className="space-y-6">{children}</div>
    </>
  );
}
