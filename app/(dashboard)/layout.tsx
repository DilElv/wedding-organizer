import Link from "next/link";
import { LogOut } from "lucide-react";
import { requireSession } from "@/lib/access";
import { logout } from "@/app/login/actions";
import { BottomNav, SidebarNav, type NavItem } from "@/components/admin/nav";
import { getSite } from "@/lib/javiera";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, site] = await Promise.all([requireSession(), getSite()]);
  const admin = user.role === "ADMIN";
  const items: NavItem[] = admin
    ? [{ href: "/dashboard", label: "Dashboard", icon: "dashboard" }, { href: "/events", label: "Proyek", icon: "events" }, { href: "/website", label: "Website", icon: "website" }, { href: "/staff", label: "Petugas", icon: "staff" }]
    : [{ href: "/dashboard", label: "Beranda", icon: "dashboard" }, { href: "/events", label: "Proyek", icon: "events" }, { href: "/checkin", label: "Check-in", icon: "checkin" }];
  const initial = user.name.trim().charAt(0).toUpperCase() || "J";

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink p-5 text-pearl lg:flex">
        <Link href="/dashboard" className="flex items-center gap-3" aria-label="Javiera Wedding, ke dashboard">
          {site.logoUrl ? <img src={site.logoUrl} alt="Javiera Wedding" className="h-10 w-12 object-contain" /> : <span className="grid h-10 w-10 place-items-center rounded-full border border-gold font-sdisplay text-lg text-gold" aria-hidden>J</span>}
          <span className="leading-none"><span className="block font-sscript text-3xl text-gold-soft">Javiera</span><span className="block text-xs text-pearl/60">Ruang kerja</span></span>
        </Link>
        <SidebarNav items={items} />
        <div className="mt-auto flex items-center gap-3 rounded-xl border border-white/10 p-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold/20 font-semibold text-gold-soft" aria-hidden>{initial}</span>
          <Link href="/account" className="min-w-0 flex-1 rounded-lg hover:text-gold-soft" title="Akun saya"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs text-pearl/55">{admin ? "Admin" : "Petugas"} · ganti kata sandi</p></Link>
          <form action={logout}><button className="grid h-10 w-10 place-items-center rounded-lg text-pearl/60 hover:bg-white/10 hover:text-pearl" title="Keluar" aria-label="Keluar"><LogOut size={18} /></button></form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-pearl/90 px-4 backdrop-blur lg:hidden">
          <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 font-sscript text-3xl leading-none text-gold-deep">{site.logoUrl ? <img src={site.logoUrl} alt="Javiera Wedding" className="h-9 w-12 object-contain" /> : "Javiera"}<span className="text-base font-sbody font-semibold text-ink">{site.logoUrl ? "Javiera" : ""}</span></Link>
          <div className="flex items-center gap-1">
            <Link href="/account" aria-label="Akun saya" className="grid h-11 w-11 place-items-center rounded-full bg-gold/20 text-sm font-semibold text-gold-deep">{initial}</Link>
            <form action={logout}><button className="grid h-11 w-11 place-items-center rounded-lg text-slate-500" title="Keluar" aria-label="Keluar"><LogOut size={19} /></button></form>
          </div>
        </header>
        <main className="mx-auto w-full min-w-0 max-w-[1400px] px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">{children}</main>
      </div>
      <BottomNav items={items} />
    </div>
  );
}
