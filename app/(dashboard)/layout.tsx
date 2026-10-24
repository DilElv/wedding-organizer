import Link from "next/link";
import { CalendarHeart, LayoutDashboard, QrCode, Users, LogOut, UserCog } from "lucide-react";
import { requireSession } from "@/lib/access";
import { logout } from "@/app/login/actions";

const links = [["/dashboard", "Dashboard", LayoutDashboard], ["/events", "Proyek Pernikahan", CalendarHeart], ["/checkin", "QR Check-in", QrCode], ["/guests", "Guestbook", Users], ["/staff", "Petugas", UserCog]] as const;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();
  return <div className="min-h-screen bg-slate-50 md:flex">
    <aside className="fixed inset-y-0 left-0 z-40 flex w-16 flex-col items-center border-r bg-white py-4 shadow-sm md:sticky md:top-0 md:h-screen md:w-64 md:items-stretch md:p-4 md:shadow-none">
      <Link href="/dashboard" className="flex items-center justify-center gap-2 text-lg font-bold text-emerald-700 md:justify-start" aria-label="BikinSaaS Dashboard"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">♥</span><span className="hidden md:inline">BikinSaaS</span></Link>
      <nav aria-label="Navigasi dashboard" className="mt-7 flex w-full flex-1 flex-col items-center gap-2 overflow-y-auto px-2 md:mt-8 md:items-stretch md:gap-1 md:px-0">{links.map(([href, name, Icon]) => <Link key={href} href={href} title={name} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 md:h-auto md:w-auto md:justify-start md:gap-3 md:px-3 md:py-3 md:text-sm md:font-medium"><Icon size={18}/><span className="sr-only md:not-sr-only">{name}</span></Link>)}</nav>
      <div className="mt-auto flex items-center justify-center md:justify-between md:border-t md:pt-4"><div className="hidden text-right md:block"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-slate-500">{user.role}</p></div><form action={logout}><button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" title="Keluar" aria-label="Keluar"><LogOut size={18}/></button></form></div>
    </aside>
    <main className="min-w-0 flex-1 pl-16 md:pl-0"><header className="flex min-h-16 items-center justify-between border-b bg-white px-5 py-3 md:px-8"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 md:text-xs">Wedding operations</p><h1 className="text-sm font-bold md:text-base">Kelola hari istimewa dengan mudah</h1></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 md:px-3 md:text-xs">{user.role}</span></header><div className="p-4 sm:p-5 md:p-8">{children}</div></main>
  </div>;
}
