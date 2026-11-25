import Link from "next/link";
import { CheckCircle2, Clock, Hourglass, UserCheck, Users, UsersRound, XCircle, type LucideIcon } from "lucide-react";
import { percent, type GuestStats } from "@/lib/guest-stats";

const n = (v: number) => v.toLocaleString("id-ID");

type Card = { key: string; label: string; value: number; hint: string; icon: LucideIcon; tone: string; query?: string };

// Tujuh angka utama tamu, sama di ringkasan acara dan guestbook. Di guestbook kartu sekaligus menjadi filter.
//  Semua = seluruh undangan (import, form, manual). Belum check-in = konfirmasi hadir yang belum datang.
//  Total pax = jumlah orang yang benar-benar masuk (pax tamu yang sudah check-in).
export function GuestStatGrid({ stats, base, active }: { stats: GuestStats; base?: string; active?: string }) {
  const cards: Card[] = [
    { key: "all", label: "Total undangan", value: stats.total, hint: "Import, form & manual", icon: Users, tone: "bg-slate-100 text-slate-600", query: "" },
    { key: "rsvp=ATTENDING", label: "Konfirmasi hadir", value: stats.attending, hint: `${n(stats.paxExpected)} orang direncanakan`, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700", query: "rsvp=ATTENDING" },
    { key: "rsvp=DECLINED", label: "Tidak hadir", value: stats.declined, hint: `${percent(stats.declined, stats.total)}% dari undangan`, icon: XCircle, tone: "bg-rose-50 text-rose-700", query: "rsvp=DECLINED" },
    { key: "rsvp=PENDING", label: "Menunggu", value: stats.pending, hint: "Belum menjawab", icon: Clock, tone: "bg-slate-100 text-slate-600", query: "rsvp=PENDING" },
    { key: "checkin=yes", label: "Sudah datang", value: stats.checkedIn, hint: `${n(stats.checkedIn)} dari ${n(stats.attending)} konfirmasi hadir · ${percent(stats.checkedIn, stats.attending)}%`, icon: UserCheck, tone: "bg-gold/15 text-gold-deep", query: "checkin=yes" },
    { key: "checkin=no", label: "Belum datang", value: stats.notCheckedIn, hint: "Konfirmasi hadir, belum check-in", icon: Hourglass, tone: "bg-amber-50 text-amber-700", query: "checkin=no" },
    { key: "pax", label: "Orang sudah masuk", value: stats.paxIn, hint: `Target ${n(stats.paxExpected)} orang`, icon: UsersRound, tone: "bg-gold/15 text-gold-deep" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
      {cards.map((c) => {
        const on = active !== undefined && c.query !== undefined && active === c.query;
        const body = (
          <>
            <div className="flex items-start justify-between gap-2">
              <p className={`text-sm ${on ? "text-pearl/75" : "text-slate-500"}`}>{c.label}</p>
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${on ? "bg-white/15 text-pearl" : c.tone}`}><c.icon size={16} aria-hidden /></span>
            </div>
            <p className="mt-2 text-[1.7rem] font-bold leading-tight tabular-nums">{n(c.value)}</p>
            <p className={`mt-1 text-xs ${on ? "text-pearl/70" : "text-slate-500"}`}>{c.hint}</p>
          </>
        );
        const cls = `card block p-4 ${on ? "!border-ink !bg-ink text-pearl" : ""}`;
        return base && c.query !== undefined
          ? <Link key={c.key} href={c.query ? `${base}?${c.query}` : base} aria-current={on ? "true" : undefined} className={`${cls} transition-shadow hover:shadow-md`}>{body}</Link>
          : <div key={c.key} className={cls}>{body}</div>;
      })}
    </div>
  );
}
