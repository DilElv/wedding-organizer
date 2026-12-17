"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { CheckCircle2, Download, Heart, Loader2, QrCode } from "lucide-react";
import type { InvitationEvent, InvitationGuest } from "./types";
import { tk } from "./tokens";

type Result = { token: string; qr: string };

export function RsvpPanel({ event, guest, guestName, inlineResult = false, compact = false, preview = false }: { event: InvitationEvent; guest?: InvitationGuest | null; guestName?: string; inlineResult?: boolean; compact?: boolean; preview?: boolean }) {
  const theme = tk;
  const [name, setName] = useState(guest?.name || guestName || "");
  const [phone, setPhone] = useState(guest?.phone || "");
  const [pax, setPax] = useState(guest?.pax || 1);
  const [status, setStatus] = useState<"ATTENDING" | "DECLINED">("ATTENDING");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [previewed, setPreviewed] = useState(false);

  if (guest?.rsvp === "ATTENDING" && guest.qrDataUrl) {
    return (
      <div className="text-center">
        <span className={`mx-auto grid h-12 w-12 place-items-center rounded-full ${theme.accentSoft} ${theme.accent}`}><CheckCircle2 size={24} /></span>
        <h3 className={`${theme.serif} mt-4 text-2xl`}>Kehadiran terkonfirmasi</h3>
        <p className={`mt-2 text-sm ${theme.muted}`}>Terima kasih, {guest.name}. Tunjukkan QR ini saat registrasi di venue.</p>
        <div className={`mx-auto mt-6 w-fit rounded-2xl border p-4 ${theme.panelBorder} ${theme.panel}`}>
          <img src={guest.qrDataUrl} alt={`QR check-in ${guest.name}`} className="h-52 w-52" />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <a download={`qr-${event.slug}-${guest.name.replace(/\s+/g, "-")}.png`} href={guest.qrDataUrl} className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.button}`}><Download size={15} /> Simpan QR</a>
          <span className={`text-xs ${theme.muted}`}>{guest.pax} orang · {guest.checkedIn ? "Sudah check-in" : "Belum check-in"}</span>
        </div>
      </div>
    );
  }

  if (guest?.rsvp === "DECLINED") {
    return (
      <div className="text-center">
        <Heart className={`mx-auto ${theme.accent}`} fill="currentColor" />
        <h3 className={`${theme.serif} mt-4 text-2xl`}>Terima kasih, {guest.name}</h3>
        <p className={`mt-2 text-sm ${theme.muted}`}>Konfirmasi tidak hadir sudah kami terima. Doa dan restu Anda sangat berarti bagi kami.</p>
      </div>
    );
  }

  async function submit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    if (loading) return;
    if (preview) { setPreviewed(true); return; }
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/rsvp/${event.slug}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, phone, status, pax, guestToken: guest?.token }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Konfirmasi gagal disimpan.");
      if (guest && !inlineResult) {
        window.location.reload();
        return;
      }
      if (data.token) {
        const qr = await QRCode.toDataURL(data.token, { width: 320, margin: 2, color: { dark: event.design.palette.deep, light: "#ffffff" } });
        setResult({ token: data.token, qr });
      } else {
        setResult({ token: "", qr: "" });
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Konfirmasi gagal disimpan.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="text-center">
        <CheckCircle2 className={`mx-auto ${theme.accent}`} size={40} />
        <h3 className={`${theme.serif} mt-3 text-2xl`}>{result.qr ? "Sampai jumpa!" : "Terima kasih"}</h3>
        <p className={`mt-2 text-sm ${theme.muted}`}>{result.qr ? "Simpan QR di bawah ini dan tunjukkan saat registrasi." : "Konfirmasi Anda sudah kami terima."}</p>
        {result.qr && (
          <>
            <div className={`mx-auto mt-5 w-fit rounded-2xl border p-3 ${theme.panelBorder} ${theme.panel}`}><img src={result.qr} alt="QR check-in" className="h-48 w-48" /></div>
            <a download="qr-checkin.png" href={result.qr} className={`mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] ${theme.button}`}><Download size={15} /> Simpan QR</a>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md">
      <div className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em]">
        <QrCode size={14} className={theme.accent} /> RSVP
      </div>
      <p className={`mt-3 text-center text-sm ${theme.muted}`}>Mohon konfirmasi kehadiran Anda sebelum hari acara.</p>
      {error && <p className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {previewed && <p role="status" className="mt-4 text-sm">Pratinjau: konfirmasi tidak dikirim.</p>}
      <label className={`mt-6 block text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.muted}`} htmlFor="rsvp-name">Nama lengkap</label>
      <input id="rsvp-name" value={name} onChange={(e) => setName(e.target.value)} required readOnly={!!guest} className={`mt-2 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:ring-2 ${theme.panelBorder}`} placeholder="Nama Anda" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <label className={`block text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.muted}`} htmlFor="rsvp-phone">WhatsApp</label>
          <input id="rsvp-phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className={`mt-2 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:ring-2 ${theme.panelBorder}`} placeholder="08..." />
        </div>
        <div>
          <label className={`block text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.muted}`} htmlFor="rsvp-pax">Jumlah orang</label>
          <input id="rsvp-pax" type="number" min={1} max={20} value={pax} onChange={(e) => setPax(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className={`mt-2 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:ring-2 ${theme.panelBorder}`} />
        </div>
      </div>
      <fieldset className="mt-5">
        <legend className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${theme.muted}`}>Kehadiran</legend>
        <div className={`mt-2 grid gap-2 ${compact ? "" : "sm:grid-cols-2"}`}>
          {([["ATTENDING", "Saya akan hadir"], ["DECLINED", "Belum bisa hadir"]] as const).map(([value, label]) => (
            <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm transition ${status === value ? `border-current ${theme.accent}` : theme.panelBorder}`}>
              <input type="radio" name="rsvp-status" value={value} checked={status === value} onChange={() => setStatus(value)} className="accent-current" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <button disabled={loading} className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] transition disabled:opacity-60 ${theme.button}`}>
        {loading ? <><Loader2 size={16} className="animate-spin" /> Menyimpan...</> : "Kirim konfirmasi"}
      </button>
    </form>
  );
}
