import { CheckCircle2, Clock, UserCheck, Users, UsersRound, XCircle } from "lucide-react";
import { StatCard } from "@/components/ui/kit";
import { percent, type GuestStats } from "@/lib/guest-stats";

const n = (v: number) => v.toLocaleString("id-ID");

// Enam angka utama tamu, urutan sama di ringkasan acara dan guestbook.
// Total pax = jumlah orang yang sudah masuk (pax tamu yang sudah check-in), bukan sekadar jumlah undangan.
export function GuestStatGrid({ stats, base }: { stats: GuestStats; base?: string }) {
  const link = (q: string) => (base ? `${base}?${q}` : undefined);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      <StatCard label="Total tamu" value={n(stats.total)} hint={`${n(stats.paxAll)} orang diundang`} icon={Users} tone="slate" href={base} />
      <StatCard label="Hadir" value={n(stats.attending)} hint={`${n(stats.paxExpected)} orang konfirmasi · ${percent(stats.attending, stats.total)}%`} icon={CheckCircle2} tone="green" href={link("rsvp=ATTENDING")} />
      <StatCard label="Tidak hadir" value={n(stats.declined)} hint={`${percent(stats.declined, stats.total)}% dari undangan`} icon={XCircle} tone="rose" href={link("rsvp=DECLINED")} />
      <StatCard label="Menunggu" value={n(stats.pending)} hint="Belum menjawab RSVP" icon={Clock} tone="slate" href={link("rsvp=PENDING")} />
      <StatCard label="Sudah check-in" value={n(stats.checkedIn)} hint={`${percent(stats.checkedIn, stats.attending || stats.total)}% dari ${stats.attending ? "yang hadir" : "undangan"}`} icon={UserCheck} href={link("checkin=yes")} />
      <StatCard label="Total pax" value={n(stats.paxIn)} hint={`orang sudah masuk · target ${n(stats.paxExpected)}`} icon={UsersRound} />
    </div>
  );
}
