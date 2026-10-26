"use client";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { QrCode, CheckCircle, Camera, X } from "lucide-react";

export function CheckinClient({ events }: { events: { id: string; title: string }[] }) {
  const [eventId, setEventId] = useState(events[0]?.id || "");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  async function checkin(value = token) {
    const normalized = value.trim();
    if (!eventId) return toast.error("Pilih event terlebih dahulu.");
    if (!normalized) return toast.error("QR atau token belum terbaca.");
    setLoading(true);
    try {
      const r = await fetch("/api/checkin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, token: normalized }) });
      const d = await r.json();
      if (r.ok) { toast.success(`${d.guest} berhasil check-in`); setToken(""); }
      else toast.error(d.error || "QR tidak dapat divalidasi.");
    } catch { toast.error("Koneksi ke server check-in gagal."); }
    finally { setLoading(false); }
  }
  return <div className="grid gap-5 lg:grid-cols-2">
    <div className="card p-4 sm:p-6"><h3 className="font-bold">Check-in manual</h3><p className="mb-5 text-sm text-slate-500">Token dapat ditempel bila kamera bermasalah.</p>
      <label className="label">Pilih event</label><select className="field mb-4" value={eventId} onChange={e => setEventId(e.target.value)}>{events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
      <label className="label">Token QR</label><input value={token} onChange={e => setToken(e.target.value)} className="field mb-4" placeholder="Hasil scan akan muncul di sini" />
      <button onClick={() => checkin()} disabled={loading} className="btn-primary w-full"><CheckCircle size={17} />{loading ? "Memvalidasi..." : "Check-in tamu"}</button>
    </div>
    <CameraScanner eventId={eventId} onDetected={value => { setToken(value); checkin(value); }} />
  </div>;
}

function CameraScanner({ eventId, onDetected }: { eventId: string; onDetected: (value: string) => void }) {
  const scanner = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const locked = useRef(false);
  const [state, setState] = useState<"idle" | "starting" | "scanning">("idle");
  const [hint, setHint] = useState("Arahkan kamera laptop ke QR dari jarak 15–25 cm.");
  async function stop() {
    const active = scanner.current;
    scanner.current = null;
    locked.current = false;
    if (active?.isScanning) await active.stop().catch(() => undefined);
    setState("idle");
  }
  async function start() {
    if (!eventId) return toast.error("Pilih event terlebih dahulu.");
    setState("starting"); setHint("Meminta izin kamera...");
    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
      const cameras = await Html5Qrcode.getCameras();
      if (!cameras.length) throw new Error("Kamera tidak ditemukan");
      const preferred = cameras.find(c => /back|rear|environment/i.test(c.label)) || cameras[0];
      const instance = new Html5Qrcode("reader", { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false });
      scanner.current = instance;
      await instance.start(preferred.id, { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 }, async decodedText => {
        if (locked.current) return;
        locked.current = true;
        setHint("QR terbaca. Memvalidasi ke server...");
        await stop();
        onDetected(decodedText);
      }, () => undefined);
      setState("scanning"); setHint("Kamera aktif — posisikan QR di dalam kotak.");
    } catch (error) {
      await stop();
      const message = error instanceof Error ? error.message : "Kamera tidak dapat diakses";
      setHint("Kamera gagal diakses. Izinkan permission kamera pada browser, lalu coba lagi.");
      toast.error(message.includes("NotAllowed") ? "Izin kamera ditolak oleh browser." : "Kamera tidak dapat diakses.");
    }
  }
  useEffect(() => () => { void stop(); }, []);
  return <div className="card p-4 sm:p-6"><div className="flex items-center justify-between gap-3"><div className="min-w-0"><h3 className="font-bold">Scan kamera</h3><p className="mt-1 text-sm text-slate-500">Pilih event yang sesuai dengan QR tamu.</p></div>{state === "scanning" && <button onClick={() => void stop()} className="btn-secondary shrink-0 !p-2" title="Matikan kamera"><X size={17}/></button>}</div><div id="reader" className="mt-5 max-w-full overflow-hidden rounded-xl bg-slate-100 [&_video]:w-full"/><p className="mt-3 text-xs text-slate-500">{hint}</p>{state !== "scanning" && <button disabled={state === "starting" || !eventId} onClick={() => void start()} className="btn-secondary mt-4 w-full"><Camera size={17}/>{state === "starting" ? "Menyalakan kamera..." : "Aktifkan kamera"}</button>}</div>;
}
