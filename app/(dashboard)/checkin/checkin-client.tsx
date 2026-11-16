"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cancelCheckin, setArrivedPax } from "./actions";
import { AlertTriangle, Minus, Plus, Undo2, Camera, UserCheck, Users, UsersRound, CameraOff, CheckCircle2, Loader2, Search, UserPlus, Volume2, VolumeX, XCircle } from "lucide-react";

type EventOption = { id: string; title: string };
type Live = {
  total: number; attending: number; declined: number; pending: number; checkedIn: number; notCheckedIn: number; paxExpected: number; paxIn: number; paxAll: number;
  categories: { name: string; guests: number; checkedIn: number; paxIn: number }[];
  recent: { id: string; guestId: string; name: string; pax: number; category: string | null; at: string }[];
};
type Detail = { id: string; name: string; pax: number; category: string | null };
type Payload = { token?: string; guestId?: string; walkIn?: { name: string; pax: number }; force?: boolean };
type Result =
  | { kind: "ok"; detail: Detail; at: string }
  | { kind: "dup"; detail: Detail; at: string }
  | { kind: "error"; message: string }
  | { kind: "confirm"; detail: Detail; message: string; payload: Payload };
type Hit = { id: string; name: string; pax: number; category: string | null; rsvp: "ATTENDING" | "DECLINED" | "PENDING"; checkedInAt: string | null };

const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Jakarta" });
const time = (iso: string) => clock.format(new Date(iso));

export function CheckinClient({ events }: { events: EventOption[] }) {
  const [eventId, setEventId] = useState(events[0]?.id || "");
  const [live, setLive] = useState<Live | null>(null);
  const [online, setOnline] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  // Pop up di tengah layar setiap hasil scan; bertambah tiap hasil baru supaya hasil yang sama tetap muncul lagi.
  const [popup, setPopup] = useState(0);
  const closePopup = useCallback(() => setPopup(0), []);
  const [sound, setSound] = useState(true);
  const audio = useRef<AudioContext | null>(null);

  const beep = useCallback((ok: boolean) => {
    if (typeof navigator !== "undefined") navigator.vibrate?.(ok ? 80 : [120, 60, 120]);
    if (!sound) return;
    try {
      audio.current ??= new AudioContext();
      const ctx = audio.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = ok ? 880 : 220;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (ok ? 0.18 : 0.4));
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (ok ? 0.2 : 0.42));
    } catch {
      // suara hanya pelengkap
    }
  }, [sound]);

  const refresh = useCallback(async () => {
    if (!eventId) return;
    try {
      const res = await fetch(`/api/events/${eventId}/live`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setLive(await res.json());
      setOnline(true);
    } catch {
      setOnline(false);
    }
  }, [eventId]);

  // Polling tiap 3 detik selama tab terlihat, sehingga check-in dari perangkat lain ikut muncul.
  useEffect(() => {
    setLive(null);
    setResult(null);
    void refresh();
    const timer = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 3000);
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [refresh]);

  const submit = useCallback(async (payload: Payload) => {
    if (!eventId) return toast.error("Pilih proyek terlebih dahulu.");
    setBusy(true);
    try {
      const res = await fetch("/api/checkin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, ...payload }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setResult({ kind: "ok", detail: data.detail, at: data.at }); beep(true); }
      else if (res.status === 409 && data.detail) { setResult({ kind: "dup", detail: data.detail, at: data.at }); beep(false); }
      else if (data.needsConfirm) { setResult({ kind: "confirm", detail: data.detail, message: data.error, payload }); beep(false); }
      else { setResult({ kind: "error", message: data.error || "QR tidak dapat divalidasi." }); beep(false); }
    } catch {
      setResult({ kind: "error", message: "Koneksi ke server gagal. Coba lagi." });
      beep(false);
    } finally {
      setBusy(false);
      setPopup((n) => n + 1);
      void refresh();
    }
  }, [eventId, beep, refresh]);

  // Redo: batalkan check-in yang salah input. Total pax ikut berkurang.
  const undo = useCallback(async (guestId: string, name: string) => {
    if (!window.confirm(`Batalkan check-in ${name}? Tamu kembali ke Belum check-in.`)) return;
    const res = await cancelCheckin(guestId);
    if (res.ok) { toast.success(res.message); setResult((r) => (r && r.kind !== "error" && r.detail.id === guestId ? null : r)); }
    else toast.error(res.message);
    void refresh();
  }, [refresh]);

  const updatePax = useCallback(async (guestId: string, pax: number) => {
    const res = await setArrivedPax(guestId, pax);
    if (res.ok) setResult((r) => (r && r.kind !== "error" && r.detail.id === guestId ? { ...r, detail: { ...r.detail, pax } } as Result : r));
    else toast.error(res.message);
    void refresh();
  }, [refresh]);

  // Target kedatangan: tamu yang konfirmasi hadir.
  const guestTarget = live ? live.attending : 0;
  const paxTarget = live ? live.paxExpected || live.paxAll : 0;

  return (
    <div className="grid gap-5">
      <section className="card p-4 sm:p-5" aria-label="Statistik langsung">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {events.length > 1 ? (
            <label className="min-w-0 flex-1 basis-60 text-sm font-medium">Proyek
              <select className="field mt-1.5" value={eventId} onChange={(e) => setEventId(e.target.value)}>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
            </label>
          ) : <p className="min-w-0 flex-1 truncate font-semibold">{events[0]?.title || "Belum ada proyek"}</p>}
          <div className="flex items-center gap-2">
            <span className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-semibold ${online ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`} role="status">
              <span className={`h-2 w-2 rounded-full ${online ? "animate-pulse bg-emerald-500" : "bg-rose-500"}`} />{online ? "Langsung" : "Terputus, mencoba lagi"}
            </span>
            <button type="button" onClick={() => setSound((v) => !v)} aria-pressed={sound} aria-label={sound ? "Matikan suara" : "Nyalakan suara"} className="grid h-11 w-11 place-items-center rounded-xl border bg-white text-slate-600">{sound ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Meter icon={UserCheck} label="Tamu sudah check-in" hint="Jumlah undangan (QR) yang sudah masuk" value={live?.checkedIn} target={guestTarget} targetLabel="konfirmasi hadir" />
          <Meter icon={UsersRound} label="Total pax masuk" hint="Jumlah orang yang masuk, termasuk yang dibawa tiap tamu" value={live?.paxIn} target={paxTarget} targetLabel="orang ditargetkan" />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-slate-200 sm:grid-cols-3 lg:grid-cols-6">
          <Small label="Semua undangan" value={live?.total} />
          <Small label="Hadir (RSVP)" value={live?.attending} tone="text-emerald-700" />
          <Small label="Tidak hadir" value={live?.declined} tone="text-rose-700" />
          <Small label="Menunggu" value={live?.pending} />
          <Small label="Belum check-in" value={live?.notCheckedIn} tone="text-amber-700" />
          <Small label="Sisa pax" value={live ? Math.max(0, paxTarget - live.paxIn) : undefined} />
        </dl>
        {live && live.categories.length > 1 && (
          <details className="group mt-4">
            <summary className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600"><Users size={16} aria-hidden /> Rincian per kategori tamu</summary>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {live.categories.map((c) => (
                <li key={c.name} className="rounded-xl border bg-white p-3">
                  <div className="flex items-baseline justify-between gap-2"><span className="truncate font-semibold">{c.name}</span><span className="shrink-0 text-sm tabular-nums text-slate-500">{c.checkedIn}/{c.guests} tamu</span></div>
                  <Bar value={c.checkedIn} target={c.guests} thin />
                  <p className="mt-1.5 text-xs text-slate-500">{c.paxIn} orang sudah masuk</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid content-start gap-5">
          <Scanner active={Boolean(eventId)} onCode={(code) => submit({ token: code })} />
          <ResultCard result={result} busy={busy} onConfirm={(payload) => submit({ ...payload, force: true })} onClear={() => setResult(null)} onUndo={undo} onPax={updatePax} />
          <ResultPopup key={popup} show={popup > 0} result={result} onConfirm={(payload) => submit({ ...payload, force: true })} onClose={closePopup} />
        </div>
        <div className="grid content-start gap-5">
          <ManualSearch eventId={eventId} onPick={(id) => submit({ guestId: id })} />
          <WalkIn onAdd={(name, pax) => submit({ walkIn: { name, pax } })} disabled={busy} />
          <Recent items={live?.recent ?? []} onUndo={undo} />
        </div>
      </div>
    </div>
  );
}

const num = (v?: number) => (v === undefined ? "-" : v.toLocaleString("id-ID"));

function Bar({ value = 0, target, thin }: { value?: number; target: number; thin?: boolean }) {
  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <div className={`mt-2 overflow-hidden rounded-full bg-pearl-2 ${thin ? "h-1.5" : "h-3"}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

function Meter({ icon: Icon, label, hint, value, target, targetLabel }: { icon: typeof Users; label: string; hint: string; value?: number; target: number; targetLabel: string }) {
  const pct = target > 0 && value !== undefined ? Math.round((value / target) * 100) : 0;
  return (
    <div className="rounded-2xl border bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="font-semibold">{label}</p><p className="text-xs text-slate-500">{hint}</p></div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-deep"><Icon size={20} aria-hidden /></span>
      </div>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className="text-4xl font-bold leading-tight sm:text-5xl">{num(value)}</span>
        <span className="text-base text-slate-500">dari {num(target)} {targetLabel}</span>
        <span className="ml-auto text-lg font-semibold text-gold-deep">{pct}%</span>
      </p>
      <Bar value={value} target={target} />
    </div>
  );
}

function Small({ label, value, tone = "" }: { label: string; value?: number; tone?: string }) {
  return (
    <div className="bg-white p-3 sm:p-4">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className={`mt-0.5 text-2xl font-bold leading-tight tabular-nums ${tone}`}>{num(value)}</dd>
    </div>
  );
}

// Pop up besar di tengah layar: hijau berhasil, kuning sudah masuk/perlu konfirmasi, merah gagal.
// Berhasil menutup sendiri setelah 2,5 detik agar petugas bisa langsung scan tamu berikutnya.
function ResultPopup({ show, result, onConfirm, onClose }: { show: boolean; result: Result | null; onConfirm: (payload: Payload) => void; onClose: () => void }) {
  useEffect(() => {
    if (!show || !result) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const timer = result.kind === "ok" ? window.setTimeout(onClose, 2500) : result.kind === "dup" || result.kind === "error" ? window.setTimeout(onClose, 4000) : 0;
    return () => { window.removeEventListener("keydown", onKey); if (timer) window.clearTimeout(timer); };
  }, [show, result, onClose]);
  if (!show || !result) return null;
  const ok = result.kind === "ok";
  const tone = ok ? { ring: "bg-emerald-500", text: "text-emerald-700", title: "Scan berhasil" }
    : result.kind === "error" ? { ring: "bg-rose-500", text: "text-rose-700", title: "Scan gagal" }
    : result.kind === "dup" ? { ring: "bg-amber-500", text: "text-amber-700", title: "Sudah check-in" }
    : { ring: "bg-amber-500", text: "text-amber-700", title: "Perlu konfirmasi" };
  const Icon = ok ? CheckCircle2 : result.kind === "error" ? XCircle : AlertTriangle;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/60 p-5" onClick={onClose} role="presentation">
      <div role="alertdialog" aria-modal="true" aria-labelledby="scan-title" onClick={(e) => e.stopPropagation()}
        className="checkin-pop w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl sm:p-8">
        <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full text-white ${tone.ring}`}><Icon size={44} aria-hidden /></span>
        <p id="scan-title" className={`mt-4 text-2xl font-bold ${tone.text}`}>{tone.title}</p>
        {result.kind === "error" ? <p className="mt-2 text-slate-600">{result.message}</p> : (
          <>
            <p className="mt-3 break-words text-2xl font-bold leading-tight text-ink">{result.detail.name}</p>
            <p className="mt-1 text-slate-600"><span className="font-semibold text-ink">{result.detail.pax} pax</span>{result.detail.category ? ` · ${result.detail.category}` : ""}{result.kind !== "confirm" ? ` · ${time(result.at)}` : ""}</p>
            {result.kind === "confirm" && <p className="mt-2 text-sm text-slate-600">{result.message}</p>}
          </>
        )}
        {result.kind === "confirm" ? (
          <div className="mt-6 grid gap-2">
            <button type="button" onClick={() => { onClose(); onConfirm(result.payload); }} className="btn-primary !min-h-12">Tetap check-in</button>
            <button type="button" onClick={onClose} className="btn-secondary !min-h-12">Batal</button>
          </div>
        ) : (
          <button type="button" onClick={onClose} autoFocus className="btn-secondary mt-6 !min-h-12 w-full">{ok ? "Scan berikutnya" : "Tutup"}</button>
        )}
      </div>
    </div>
  );
}

function ResultCard({ result, busy, onConfirm, onClear, onUndo, onPax }: { result: Result | null; busy: boolean; onConfirm: (payload: Payload) => void; onClear: () => void; onUndo: (guestId: string, name: string) => void; onPax: (guestId: string, pax: number) => void }) {
  if (busy) return <div className="card grid min-h-44 place-items-center p-6 text-slate-500" role="status"><Loader2 className="animate-spin" /> <span className="sr-only">Memeriksa</span></div>;
  if (!result) return <div className="card grid min-h-44 place-items-center border-dashed p-6 text-center text-slate-400"><p>Hasil scan tampil di sini.<br /><span className="text-sm">Arahkan QR tamu ke kamera atau cari namanya.</span></p></div>;
  const tones = {
    ok: "border-emerald-300 bg-emerald-50 text-emerald-900", dup: "border-amber-300 bg-amber-50 text-amber-900",
    error: "border-rose-300 bg-rose-50 text-rose-900", confirm: "border-amber-300 bg-amber-50 text-amber-900",
  } as const;
  const Icon = result.kind === "ok" ? CheckCircle2 : result.kind === "error" ? XCircle : AlertTriangle;
  return (
    <div className={`card border-2 p-5 sm:p-6 ${tones[result.kind]}`} role="alert">
      <div className="flex items-start gap-4">
        <Icon size={44} className="shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          {result.kind === "error" ? <p className="text-xl font-bold">{result.message}</p> : (
            <>
              <p className="text-sm font-semibold">{result.kind === "ok" ? "Check-in berhasil" : result.kind === "dup" ? "Sudah check-in sebelumnya" : result.message}</p>
              <p className="mt-1 break-words text-2xl font-bold leading-tight sm:text-3xl">{result.detail.name}</p>
              <p className="mt-1 text-lg">{result.detail.pax} orang{result.detail.category ? ` · ${result.detail.category}` : ""}{result.kind !== "confirm" ? ` · ${time(result.at)}` : ""}</p>
            </>
          )}
        </div>
      </div>
      {result.kind === "confirm" && (
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => onConfirm(result.payload)} className="btn-primary !min-h-12 flex-1">Tetap check-in, ubah jadi hadir</button>
          <button type="button" onClick={onClear} className="btn-secondary !min-h-12">Batal</button>
        </div>
      )}
      {(result.kind === "ok" || result.kind === "dup") && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-current/15 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Orang datang</span>
            <button type="button" aria-label="Kurangi" disabled={result.detail.pax <= 1} onClick={() => onPax(result.detail.id, result.detail.pax - 1)} className="grid h-11 w-11 place-items-center rounded-xl border bg-white text-ink disabled:opacity-40"><Minus size={17} /></button>
            <span className="min-w-8 text-center text-xl font-bold tabular-nums" aria-live="polite">{result.detail.pax}</span>
            <button type="button" aria-label="Tambah" disabled={result.detail.pax >= 50} onClick={() => onPax(result.detail.id, result.detail.pax + 1)} className="grid h-11 w-11 place-items-center rounded-xl border bg-white text-ink disabled:opacity-40"><Plus size={17} /></button>
          </div>
          <button type="button" onClick={() => onUndo(result.detail.id, result.detail.name)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-2 hover:underline"><Undo2 size={16} /> Batalkan check-in</button>
        </div>
      )}
    </div>
  );
}

function Scanner({ active, onCode }: { active: boolean; onCode: (code: string) => void }) {
  const scanner = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const last = useRef({ code: "", at: 0 });
  const handler = useRef(onCode);
  handler.current = onCode;
  const [state, setState] = useState<"idle" | "starting" | "scanning">("idle");
  const [hint, setHint] = useState("Kamera belum aktif.");

  const stop = useCallback(async () => {
    const current = scanner.current;
    scanner.current = null;
    if (current) {
      if (current.isScanning) await current.stop().catch(() => undefined);
      try { current.clear(); } catch { /* elemen sudah dibersihkan */ }
    }
    setState("idle");
  }, []);

  const start = useCallback(async () => {
    if (state !== "idle") return;
    setState("starting");
    setHint("Meminta izin kamera...");
    const mod = await import("html5-qrcode").catch(() => null);
    if (!mod) {
      setState("idle");
      setHint("Pemindai gagal dimuat. Muat ulang halaman lalu coba lagi.");
      return;
    }
    const { Html5Qrcode, Html5QrcodeSupportedFormats } = mod;
    // Jangan panggil Html5Qrcode.getCameras(): di sejumlah browser (terutama iOS/Chrome mobile) promise itu menggantung
    // sehingga kamera tidak pernah menyala. Mulai langsung dengan facingMode agar izin diminta sekali dan kamera aktif.
    const attempt = async (constraints: MediaTrackConstraints) => {
      const instance = new Html5Qrcode("reader", { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false });
      scanner.current = instance;
      await instance.start(constraints, {
        fps: 10,
        qrbox: (width, height) => { const edge = Math.floor(Math.min(width, height) * 0.72); return { width: edge, height: edge }; },
        aspectRatio: 1,
      }, (text) => {
        // Scanner tetap menyala. Kode yang sama diabaikan 4 detik agar satu QR tidak terkirim berulang.
        const now = Date.now();
        if (text === last.current.code && now - last.current.at < 4000) return;
        last.current = { code: text, at: now };
        handler.current(text);
      }, () => undefined);
      return instance;
    };
    try {
      try {
        await attempt({ facingMode: "environment" });
      } catch (first) {
        const reason = first instanceof Error ? first.name + " " + first.message : "";
        // Izin ditolak tidak perlu dicoba ulang; masalah constraint/kamera lain dicoba dengan kamera depan.
        if (/NotAllowed|Permission|Security/i.test(reason)) throw first;
        await stop();
        setState("starting");
        setHint("Kamera belakang tidak tersedia, mencoba kamera lain...");
        await attempt({ facingMode: "user" });
      }
      setState("scanning");
      setHint("Kamera aktif. Arahkan QR ke dalam kotak.");
    } catch (error) {
      await stop();
      const name = error instanceof Error ? error.name : "";
      const message = error instanceof Error ? error.message : "";
      setHint("Kamera gagal diakses. Izinkan kamera di browser, atau cari nama tamu secara manual.");
      if (/NotAllowed|Permission/i.test(name + message)) toast.error("Izin kamera ditolak. Buka pengaturan situs di browser lalu izinkan kamera.");
      else if (/NotFound|DevicesNotFound/i.test(name + message)) toast.error("Kamera tidak ditemukan di perangkat ini.");
      else if (/NotReadable|TrackStart/i.test(name + message)) toast.error("Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.");
      else toast.error("Kamera tidak dapat diakses.");
    }
  }, [state, stop]);

  useEffect(() => () => { void stop(); }, [stop]);

  return (
    <section className="card p-4 sm:p-5" aria-label="Scanner QR">
      <div className="flex items-center justify-between gap-3">
        <div><h3 className="font-bold">Scan QR tamu</h3><p className="text-sm text-slate-500">{hint}</p></div>
        {state === "scanning"
          ? <button type="button" onClick={() => void stop()} className="btn-secondary shrink-0"><CameraOff size={17} /> Matikan</button>
          : <button type="button" onClick={() => void start()} disabled={!active || state === "starting"} className="btn-primary shrink-0"><Camera size={17} /> {state === "starting" ? "Membuka..." : "Nyalakan kamera"}</button>}
      </div>
      <div id="reader" className={`checkin-reader mx-auto mt-4 aspect-square w-full max-w-[min(100%,24rem)] overflow-hidden rounded-2xl bg-ink ${state === "idle" ? "grid place-items-center" : ""}`}>
        {state === "idle" && <Camera size={42} className="text-gold/60" aria-hidden />}
      </div>
    </section>
  );
}

function ManualSearch({ eventId, onPick }: { eventId: string; onPick: (guestId: string) => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (q.trim().length < 2 || !eventId) { setHits([]); return; }
    const controller = new AbortController();
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/events/${eventId}/guests/search?q=${encodeURIComponent(q.trim())}`, { signal: controller.signal });
        const data = await res.json();
        setHits(data.results ?? []);
      } catch { /* dibatalkan */ } finally { setSearching(false); }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [q, eventId]);

  return (
    <section className="card p-4 sm:p-5" aria-label="Cari nama tamu">
      <h3 className="font-bold">Cari nama tamu</h3>
      <p className="text-sm text-slate-500">Bila QR tidak terbaca atau tamu lupa membawanya.</p>
      <div className="relative mt-3">
        <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-10" placeholder="Ketik nama atau nomor WhatsApp" aria-label="Cari nama tamu" />
        {searching && <Loader2 size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-slate-400" />}
      </div>
      {q.trim().length >= 2 && !searching && hits.length === 0 && <p className="mt-3 text-sm text-slate-500">Tidak ada tamu bernama itu. Gunakan Tamu langsung di bawah bila ia tidak terdaftar.</p>}
      {hits.length > 0 && (
        <ul className="mt-3 divide-y rounded-xl border">
          {hits.map((hit) => (
            <li key={hit.id} className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{hit.name}</p>
                <p className="text-xs text-slate-500">{hit.pax} orang{hit.category ? ` · ${hit.category}` : ""} · {hit.rsvp === "ATTENDING" ? "Hadir" : hit.rsvp === "DECLINED" ? "Tidak hadir" : "Belum menjawab"}</p>
              </div>
              {hit.checkedInAt ? <span className="shrink-0 text-xs font-semibold text-emerald-700">Masuk {time(hit.checkedInAt)}</span>
                : <button type="button" onClick={() => { onPick(hit.id); setQ(""); setHits([]); }} className="btn-primary !min-h-11 shrink-0 !px-4 text-sm">Check-in</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function WalkIn({ onAdd, disabled }: { onAdd: (name: string, pax: number) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="card p-4 sm:p-5">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex min-h-11 w-full items-center gap-3 text-left font-bold"><UserPlus size={19} className="text-gold-deep" aria-hidden /> Tamu langsung (belum terdaftar)</button>
      {open && (
        <form className="mt-3 grid gap-3" onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const name = String(form.get("name") || "").trim();
          if (name) { onAdd(name, Number(form.get("pax")) || 1); e.currentTarget.reset(); setOpen(false); }
        }}>
          <div className="grid grid-cols-[1fr_6rem] gap-3">
            <label className="text-sm font-medium">Nama<input name="name" required maxLength={100} className="field mt-1.5" /></label>
            <label className="text-sm font-medium">Orang<input name="pax" type="number" min={1} max={20} defaultValue={1} className="field mt-1.5" /></label>
          </div>
          <button disabled={disabled} className="btn-primary">Daftarkan dan check-in</button>
        </form>
      )}
    </section>
  );
}

function Recent({ items, onUndo }: { items: Live["recent"]; onUndo: (guestId: string, name: string) => void }) {
  return (
    <section className="card p-4 sm:p-5" aria-label="Check-in terbaru">
      <h3 className="font-bold">Baru masuk</h3>
      {items.length === 0 ? <p className="mt-3 text-sm text-slate-500">Belum ada tamu yang check-in.</p> : (
        <ul className="mt-3 divide-y" aria-live="polite">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="min-w-0"><span className="block truncate font-medium">{item.name}</span><span className="block text-xs text-slate-500"><span className="font-semibold text-slate-700">{item.pax} pax</span>{item.category ? ` · ${item.category}` : ""}</span></span>
              <span className="flex shrink-0 items-center gap-1">
                <span className="text-xs tabular-nums text-slate-500">{time(item.at)}</span>
                <button type="button" onClick={() => onUndo(item.guestId, item.name)} aria-label={`Batalkan check-in ${item.name}`} title="Batalkan check-in" className="grid h-10 w-10 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Undo2 size={16} /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
