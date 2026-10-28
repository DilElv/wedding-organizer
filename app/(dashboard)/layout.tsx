import Link from "next/link";
import { CalendarHeart, LayoutDashboard, LayoutTemplate, LogOut, UserCog } from "lucide-react";
import { requireSession } from "@/lib/access";
import { logout } from "@/app/login/actions";

const links = [["/dashboard", "Dashboard", LayoutDashboard], ["/events", "Proyek", CalendarHeart], ["/website", "Website", LayoutTemplate], ["/staff", "Petugas", UserCog]] as const;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="fixed inset-x-0 bottom-0 z-40 flex h-[calc(4.75rem+env(safe-area-inset-bottom))] items-stretch border-t bg-white/95 backdrop-blur md:sticky md:inset-y-0 md:left-0 md:top-0 md:h-screen md:w-64 md:flex-col md:border-r md:border-t-0 md:bg-white md:p-4 md:backdrop-blur-none">
        <Link href="/dashboard" className="hidden items-center gap-2 text-lg font-bold text-emerald-700 md:flex" aria-label="BikinSaaS Dashboard">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">♥</span>
          <span>BikinSaaS</span>
        </Link>
        <nav aria-label="Navigasi dashboard" className="flex flex-1 items-stretch justify-around px-1 pb-[env(safe-area-inset-bottom)] md:mt-8 md:flex-none md:flex-1 md:flex-col md:justify-start md:gap-1 md:px-0 md:pb-0">
          {links.map(([href, name, Icon]) => (
            <Link key={href} href={href} className="flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 md:flex-none md:flex-row md:gap-3 md:px-3 md:py-3 md:text-sm md:font-medium">
              <Icon size={19} />
              <span>{name}</span>
            </Link>
          ))}
        </nav>
        <div className="flex w-1/4 items-stretch border-l md:mt-auto md:w-auto md:items-center md:justify-between md:border-l-0 md:border-t md:pl-0 md:pt-4">
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-slate-500">{user.role}</p>
          </div>
          <form action={logout} className="flex h-full w-full flex-col items-center justify-center gap-1 px-1 md:h-auto md:w-auto">
            <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" title="Keluar" aria-label="Keluar"><LogOut size={19} /></button>
            <span className="text-[10px] font-semibold text-slate-500 md:hidden">Keluar</span>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0">
        <header className="flex min-h-14 items-center justify-between border-b bg-white px-4 py-3 md:min-h-16 md:px-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 md:text-xs">Wedding operations</p>
            <h1 className="text-sm font-bold md:text-base">Kelola hari istimewa dengan mudah</h1>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 md:px-3 md:text-xs">{user.role}</span>
        </header>
        <div className="p-4 sm:p-5 md:p-8">{children}</div>
      </main>
    </div>
  );
}
