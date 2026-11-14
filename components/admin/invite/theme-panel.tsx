"use client";

import { PALETTE_LABELS, type Design, type Palette } from "@/components/invitation/design";
import { FONT_PAIRS, QUICK_PALETTES } from "@/components/invitation/quick";
import { ColorInput, Field, FontSelect, ImageInput, Segmented, Toggle } from "./controls";

const samePalette = (a: Palette, b: Palette) => (Object.keys(a) as (keyof Palette)[]).every((key) => a[key].toLowerCase() === b[key].toLowerCase());

export function ThemePanel({ design, onChange, eventId, onReplay }: { design: Design; onChange: (next: Design) => void; eventId: string; onReplay?: () => void }) {
  const set = <K extends keyof Design>(key: K, value: Design[K]) => onChange({ ...design, [key]: value });
  const fonts = FONT_PAIRS.map((pair) => `family=${pair.display.replace(/ /g, "+")}&family=${pair.script.replace(/ /g, "+")}`);
  return (
    <div className="grid gap-8">
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?${fonts.join("&")}&display=swap`} />

      <section aria-labelledby="t-palet" className="grid gap-3">
        <div><h4 id="t-palet" className="font-bold">Warna</h4><p className="text-sm text-slate-500">Pilih satu. Seluruh undangan langsung berganti warna.</p></div>
        <div className="grid grid-cols-2 gap-2.5">
          {QUICK_PALETTES.map((item) => {
            const on = samePalette(item.colors, design.palette);
            return (
              <button key={item.name} type="button" aria-pressed={on} onClick={() => onChange({ ...design, palette: item.colors })} className={`overflow-hidden rounded-2xl border bg-white text-left transition-shadow hover:shadow-md ${on ? "border-gold ring-2 ring-gold/40" : ""}`}>
                <span className="flex h-12" aria-hidden>{[item.colors.bg, item.colors.surface, item.colors.accent, item.colors.deep, item.colors.btn].map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}</span>
                <span className="block px-3 py-2.5"><span className="block text-sm font-semibold">{item.name}</span><span className="block text-xs text-slate-500">{item.mood}</span></span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="t-huruf" className="grid gap-3">
        <div><h4 id="t-huruf" className="font-bold">Huruf</h4><p className="text-sm text-slate-500">Setiap pilihan sudah berupa pasangan huruf yang serasi.</p></div>
        <div className="grid gap-2.5">
          {FONT_PAIRS.map((pair) => {
            const on = design.fonts.display === pair.display && design.fonts.body === pair.body && design.fonts.script === pair.script;
            return (
              <button key={pair.name} type="button" aria-pressed={on} onClick={() => onChange({ ...design, fonts: { display: pair.display, body: pair.body, script: pair.script } })} className={`rounded-2xl border bg-white px-4 py-3 text-left transition-shadow hover:shadow-md ${on ? "border-gold ring-2 ring-gold/40" : ""}`}>
                <span className="flex items-baseline justify-between gap-3"><span className="text-sm font-semibold">{pair.name}</span><span className="text-xs text-slate-500">{pair.mood}</span></span>
                <span className="mt-1 block text-3xl leading-tight" style={{ fontFamily: `"${pair.script}", cursive` }}>Anisa &amp; Rizky</span>
                <span className="block text-base" style={{ fontFamily: `"${pair.display}", serif` }}>Rangkaian Acara Pernikahan</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="t-gaya" className="grid gap-4">
        <div><h4 id="t-gaya" className="font-bold">Suasana</h4><p className="text-sm text-slate-500">Hiasan dan gerak yang membuat undangan terasa hidup.</p></div>
        <Field label="Hiasan bergambar" hint="Bunga, ranting, ornamen sudut, dan pola latar sesuai tema.">
          <Segmented label="Paket hiasan" value={design.art} onChange={(v) => set("art", v)} options={[{ value: "minang", label: "Minang" }, { value: "jawa", label: "Jawa" }, { value: "sunda", label: "Sunda" }, { value: "betawi", label: "Betawi" }, { value: "bali", label: "Bali" }, { value: "bugis", label: "Bugis" }, { value: "celestial", label: "Bulan & bintang" }, { value: "bloom", label: "Peony" }, { value: "javanese", label: "Jawa klasik" }, { value: "artdeco", label: "Art deco" }, { value: "botanical", label: "Zaitun" }, { value: "garden", label: "Bunga" }, { value: "songket", label: "Songket" }, { value: "deco", label: "Deco" }, { value: "royal", label: "Royal" }, { value: "editorial", label: "Minimal" }]} />
        </Field>
        <Toggle checked={design.effects.parallax} onChange={(v) => set("effects", { ...design.effects, parallax: v })} label="Efek parallax saat menggulir" />
        <Toggle checked={design.effects.particles} onChange={(v) => set("effects", { ...design.effects, particles: v })} label="Partikel emas atau kelopak di sampul" />
        <Toggle checked={design.foil} onChange={(v) => set("foil", v)} label="Nama mempelai berkilau seperti foil" />
        <Field label="Animasi masuk setiap bagian"><Segmented label="Animasi" value={design.motion} onChange={(v) => set("motion", v)} options={[{ value: "fade", label: "Pudar" }, { value: "slide", label: "Naik" }, { value: "zoom", label: "Zoom" }, { value: "none", label: "Tanpa" }]} /></Field>
        <Field label="Intensitas gerak" hint="Mengatur jarak dan kelembutan animasi. Hormat pada pengaturan reduced motion perangkat.">
          <Segmented label="Intensitas" value={design.motionIntensity} onChange={(v) => set("motionIntensity", v)} options={[{ value: "subtle", label: "Halus" }, { value: "normal", label: "Normal" }, { value: "dynamic", label: "Dinamis" }]} />
        </Field>
        <Field label="Kecepatan animasi">
          <Segmented label="Kecepatan" value={String(design.motionSpeed)} onChange={(v) => set("motionSpeed", Number(v))} options={[{ value: "0.8", label: "Tenang" }, { value: "1", label: "Normal" }, { value: "1.3", label: "Cepat" }]} />
        </Field>
        <Field label="Durasi opening (detik)">
          <input type="range" min="0.3" max="3" step="0.05" value={design.openingDuration ?? 1.15} onChange={(event) => set("openingDuration", Number(event.target.value))} className="w-full" aria-label="Durasi opening" />
          <span className="text-xs text-slate-600">{design.openingDuration ?? 1.15} detik, disesuaikan kecepatan animasi</span>
        </Field>
        <Field label="Kepadatan ornamen" hint="Minimal menyisakan ruang untuk foto. Kaya menambah pita dan sudut hias.">
          <Segmented label="Kepadatan" value={design.ornamentDensity} onChange={(v) => set("ornamentDensity", v)} options={[{ value: "minimal", label: "Minimal" }, { value: "balanced", label: "Seimbang" }, { value: "rich", label: "Kaya" }]} />
        </Field>
        {onReplay && <button type="button" onClick={onReplay} className="btn-secondary !min-h-11 w-fit">Putar ulang opening</button>}
      </section>

      <details className="group rounded-2xl border bg-white">
        <summary className="flex min-h-14 cursor-pointer items-center justify-between px-4 font-semibold">Atur lebih rinci<span className="text-sm font-normal text-slate-500 group-open:hidden">warna satu per satu, sudut, tombol</span></summary>
        <div className="grid gap-7 border-t bg-pearl/50 p-4">
          <section className="grid gap-4" aria-labelledby="t-warna">
            <h4 id="t-warna" className="font-bold">Warna satu per satu</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              {PALETTE_LABELS.map(([key, label, hint]) => (
                <Field key={key} label={label} hint={hint}><ColorInput label={label} value={design.palette[key]} onChange={(value) => onChange({ ...design, palette: { ...design.palette, [key]: value } })} /></Field>
              ))}
            </div>
          </section>
          <section className="grid gap-4" aria-labelledby="t-font">
            <h4 id="t-font" className="font-bold">Huruf satu per satu</h4>
            <FontSelect kind="display" label="Huruf judul" value={design.fonts.display} onChange={(display) => onChange({ ...design, fonts: { ...design.fonts, display } })} />
            <FontSelect kind="body" label="Huruf paragraf" value={design.fonts.body} onChange={(body) => onChange({ ...design, fonts: { ...design.fonts, body } })} />
            <FontSelect kind="script" label="Huruf nama mempelai" value={design.fonts.script} onChange={(script) => onChange({ ...design, fonts: { ...design.fonts, script } })} />
          </section>
          <section className="grid gap-4" aria-labelledby="t-bentuk">
            <h4 id="t-bentuk" className="font-bold">Bentuk</h4>
            <Field label="Sudut kartu dan foto"><Segmented label="Sudut" value={design.radius} onChange={(v) => set("radius", v)} options={[{ value: "none", label: "Tajam" }, { value: "soft", label: "Lembut" }, { value: "round", label: "Bulat" }]} /></Field>
            <Field label="Bentuk tombol"><Segmented label="Tombol" value={design.button} onChange={(v) => set("button", v)} options={[{ value: "square", label: "Kotak" }, { value: "soft", label: "Lembut" }, { value: "pill", label: "Pil" }]} /></Field>
            <Field label="Garis pemisah judul"><Segmented label="Ornamen" value={design.ornament} onChange={(v) => set("ornament", v)} options={[{ value: "none", label: "Tanpa" }, { value: "line", label: "Garis" }, { value: "noir", label: "Berlian" }, { value: "leaf", label: "Daun" }, { value: "songket", label: "Songket" }, { value: "moon", label: "Bulan" }, { value: "petal", label: "Peony" }, { value: "batik", label: "Kawung" }, { value: "fan", label: "Kipas" }]} /></Field>
            <Toggle checked={design.frame} onChange={(v) => set("frame", v)} label="Bingkai di sampul dan penutup" />
            <Field label="Gaya label kecil"><Segmented label="Label" value={design.labels} onChange={(v) => set("labels", v)} options={[{ value: "caps", label: "HURUF BESAR" }, { value: "plain", label: "Biasa" }]} /></Field>
            <Field label="Foto latar halaman" hint="Kosongkan bila tidak perlu."><ImageInput value={design.bgImage} onChange={(v) => set("bgImage", v)} eventId={eventId} label="Foto latar" /></Field>
          </section>
        </div>
      </details>
    </div>
  );
}
