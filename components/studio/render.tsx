"use client";

// Renderer Javiera Studio. Satu komponen dipakai editor dan undangan publik, jadi hasil sunting = hasil tayang.
// Semua ukuran memakai satuan --u (= lebar halaman / 390), sehingga desain tetap proporsional di HP mana pun.

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FONTS, googleFontQuery } from "@/components/invitation/design";
import { ASSET_MAP } from "./assets";
import { patternCss } from "./patterns";
import { Widget, type WidgetCtx } from "./widgets";
import { Letters, MotionLayers } from "./motion";
import { BASE_W, PHOTO_FRAMES, PHOTO_SLOTS, fillText, resolvePhoto, type Doc, type El, type ImageEl, type Page, type TextEl, type TextVars, type Theme } from "@/lib/canvas/schema";
import { grows, layoutPage } from "@/lib/canvas/layout";
import { textBackgroundStyle, textInkStyle } from "@/lib/canvas/text-style";
import { eventMapsUrl } from "@/lib/maps";

const KNOWN = new Set(FONTS.map((f) => f.family));

/** Tautan Google Fonts untuk semua keluarga font yang dipakai tema dan teks. */
export function studioFontsHref(doc: Doc) {
  const fams = new Set([doc.theme.display, doc.theme.body, doc.theme.script]);
  for (const p of doc.pages) for (const e of p.els) if (e.type === "text" && !["display", "body", "script"].includes(e.props.font)) fams.add(e.props.font);
  const list = [...fams].filter((f) => KNOWN.has(f));
  if (!list.length) return null;
  return `https://fonts.googleapis.com/css2?${list.map((f) => `family=${googleFontQuery(f, true)}`).join("&")}&display=swap`;
}

/** @font-face untuk berkas font template yang dibawa dokumen (lihat Doc.fonts). */
export function localFontCss(doc: Doc) {
  return (doc.fonts ?? []).map((f) => `@font-face{font-family:"${f.family}";src:url("${f.src}");font-display:swap}`).join("");
}

/**
 * Font teks di luar daftar Studio (mis. tersalin dari template): satu tautan per keluarga,
 * supaya nama yang tidak ada di Google Fonts hanya gagal sendiri. Nama peran/font situs dilewati.
 */
export function extraFontHrefs(doc: Doc) {
  const fams = new Set<string>();
  const local = new Set((doc.fonts ?? []).map((f) => f.family));
  for (const p of doc.pages) for (const e of p.els) if (e.type === "text" && !["display", "body", "script"].includes(e.props.font) && !KNOWN.has(e.props.font) && !/^site[A-Z]/.test(e.props.font) && !local.has(e.props.font)) fams.add(e.props.font);
  return [...fams].map((f) => `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, "+")}:ital,wght@0,400;0,700;1,400&display=swap`);
}

/** Variabel tema untuk widget dan komponen undangan lama (RSVP, ucapan) yang membaca --inv-*. */
export function themeVars(t: Theme): Record<string, string> {
  return {
    "--inv-bg": t.bg, "--inv-surface": t.surface, "--inv-ink": t.ink, "--inv-muted": t.muted, "--inv-accent": t.accent,
    "--inv-btn": t.btn, "--inv-on-btn": t.onBtn, "--inv-deep": t.ink, "--inv-on-deep": t.bg,
    "--inv-accent-soft": `color-mix(in srgb, ${t.accent} 14%, ${t.bg})`, "--inv-line": `color-mix(in srgb, ${t.accent} 38%, transparent)`,
    "--inv-display": `"${t.display}", Georgia, serif`, "--inv-body": `"${t.body}", system-ui, sans-serif`, "--inv-script": `"${t.script}", cursive`,
    "--inv-radius": "16px", "--inv-btn-radius": "999px",
  };
}

const u = (n: number) => `calc(${n} * var(--u))`;

export function fontFamily(font: string) {
  if (font === "display") return "var(--inv-display)";
  if (font === "body") return "var(--inv-body)";
  if (font === "script") return "var(--inv-script)";
  return `"${font}", serif`;
}

/** Shared by display and inline text editing. */
export function textStyle(el: TextEl): CSSProperties {
  const p = el.props;
  return {
    fontFamily: fontFamily(p.font), fontSize: u(p.size), color: p.color, fontWeight: p.weight, textAlign: p.align,
    lineHeight: p.exact ? p.lineHeight : Math.max(p.lineHeight, p.font === "script" ? 1.25 : 1.35), letterSpacing: `${p.letterSpacing / 100}em`,
    fontStyle: p.italic ? "italic" : "normal", textTransform: p.upper ? "uppercase" : "none",
  };
}

export function backgroundStyle(page: Page): CSSProperties {
  const b = page.bg;
  if (b.kind === "gradient") return { background: `linear-gradient(${b.angle}deg, ${b.color}, ${b.color2})` };
  if (b.kind === "pattern") {
    const { backgroundImage, size } = patternCss(b.pattern, b.patternColor, b.scale);
    return { backgroundColor: b.color, backgroundImage, backgroundSize: `${u(size)} ${u(size)}`, "--pattern-opacity": b.opacity } as CSSProperties;
  }
  if (b.kind === "image") return { backgroundColor: b.color, backgroundImage: `linear-gradient(${b.overlayColor}${Math.round(b.overlay * 255).toString(16).padStart(2, "0")}, ${b.overlayColor}${Math.round(b.overlay * 255).toString(16).padStart(2, "0")}), url("${b.image}")`, backgroundSize: "cover", backgroundPosition: "center" };
  return { background: b.color };
}

const HEART = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 92" preserveAspectRatio="none"><path d="M50 90C-6 54-4 6 26 4c12-1 20 8 24 16 4-8 12-17 24-16 30 2 32 50-24 86z"/></svg>')}")`;

function maskStyle(el: ImageEl): CSSProperties {
  const p = el.props;
  if (p.maskSrc) { const url = `url("${p.maskSrc}")`; return { WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }; }
  switch (p.mask) {
    case "rounded": return { borderRadius: u(p.radius || 18) };
    case "circle": return { borderRadius: "9999px" };
    case "oval": return { borderRadius: "50%" };
    case "arch": return { borderRadius: `${u(el.w / 2)} ${u(el.w / 2)} 0 0` };
    case "heart": return { WebkitMaskImage: HEART, maskImage: HEART, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" };
    default: return {};
  }
}

export const photoOf = (src: string, ctx: WidgetCtx) =>
  resolvePhoto(src, { cover: ctx.event.coverImage, groom: ctx.event.groomPhoto, bride: ctx.event.bridePhoto, gallery: ctx.event.galleryImages });

function PhotoSlot({ el }: { el: ImageEl }) {
  const label = PHOTO_SLOTS.find((s) => s.token === el.props.src)?.label ?? "Foto";
  const instruction = el.props.src === "{foto}" ? "pilih di panel kanan" : "isi di tab Data";
  return (
    <div className="grid h-full w-full place-items-center overflow-hidden text-center" style={{ ...maskStyle(el), background: "repeating-linear-gradient(135deg, #00000014 0 10px, #00000008 10px 20px)", border: "2px dashed #0000003a" }}>
      <span className="px-2 text-[calc(12*var(--u))] font-semibold opacity-70">{label}<br /><span className="font-normal">{instruction}</span></span>
    </div>
  );
}

function FrameOverlay({ el }: { el: ImageEl }) {
  if (!el.props.frameStyle || el.props.frameStyle === "none") return null;
  const asset = ASSET_MAP.get(PHOTO_FRAMES.find((f) => f.style === el.props.frameStyle)?.asset ?? "");
  if (!asset) return null;
  const color = el.props.borderColor === "#ffffff" ? asset.c1 ?? "#b08a4a" : el.props.borderColor;
  return <svg viewBox={`0 0 ${asset.w} ${asset.h}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>{asset.draw(color, asset.c2 ?? "#7d8f6a", `f${el.id}`)}</svg>;
}

export function ElementBody({ el, vars, ctx }: { el: El; vars: TextVars; ctx: WidgetCtx }): ReactNode {
  switch (el.type) {
    case "text": {
      const p = el.props;
      const text = fillText(p.text, vars);
      return (
        <div className="w-full whitespace-pre-wrap [overflow-wrap:anywhere]" style={textStyle(el)}>
          <span className="align-top whitespace-pre-wrap [overflow-wrap:anywhere]" style={textBackgroundStyle(el)}>
            <span className="block" style={textInkStyle(el)}>{el.anim?.in === "letters" ? <Letters text={text} /> : text}</span>
          </span>
        </div>
      );
    }
    case "asset": {
      const a = ASSET_MAP.get(el.props.asset);
      if (!a) return null;
      return (
        <svg viewBox={`0 0 ${a.w} ${a.h}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible" style={{ transform: `${el.rot ? `rotate(${el.rot}deg)` : ""} ${el.props.flipX ? "scaleX(-1)" : ""}`.trim() || undefined }} aria-hidden>
          {a.draw(el.props.color, el.props.color2, `a${el.id}`)}
        </svg>
      );
    }
    case "image": {
      const p = el.props;
      const src = photoOf(p.src, ctx);
      // Foto otomatis yang datanya belum diisi: penanda di editor, kosong di undangan tayang.
      if (!src) return ctx.editing ? <div className="relative h-full w-full"><div className="h-full w-full" style={el.props.frameStyle && el.props.frameStyle !== "none" ? { transform: "scale(.9)" } : undefined}><PhotoSlot el={el} /></div><FrameOverlay el={el} /></div> : null;
      const frame = p.mask === "frame";
      // Ornamen bingkai berada di luar potongan foto supaya tidak ikut terpotong bentuk lengkung/oval/hati.
      const framed = p.frameStyle && p.frameStyle !== "none";
      return (
        <div className="relative h-full w-full">
          <div className="h-full w-full overflow-hidden" style={{ ...maskStyle(el), ...(framed ? { transform: "scale(.9)" } : {}), border: p.border || frame ? `${u(p.border || 8)} solid ${p.borderColor}` : undefined, boxShadow: frame ? "0 10px 30px -12px rgb(0 0 0 / .35)" : undefined }}>
            <img src={src} alt="" draggable={false} className="h-full w-full object-cover" style={{ objectPosition: `${p.posX}% ${p.posY}%`, transform: p.zoom > 1 ? `scale(${p.zoom})` : undefined }} />
          </div>
          <FrameOverlay el={el} />
        </div>
      );
    }
    case "shape": {
      const p = el.props;
      if (p.shape === "line") return <div className="absolute inset-x-0 top-1/2 -translate-y-1/2" style={{ height: u(Math.max(1, p.strokeWidth)), background: p.stroke }} />;
      return <div className="h-full w-full" style={{ background: p.fill, border: p.strokeWidth ? `${u(p.strokeWidth)} solid ${p.stroke}` : undefined, borderRadius: p.shape === "circle" ? "50%" : u(p.radius) }} />;
    }
    case "widget":
      return <Widget el={el} ctx={ctx} />;
  }
}

/** Teks dan widget formulir: tinggi mengikuti isi, bukan tinggi tersimpan. */
export const autoHeight = grows;

/** Posisi elemen di halaman dalam satuan desain. */
export function elementBox(el: El, zIndex = 1): CSSProperties {
  // Teks tingginya mengikuti isi; elemen lain memakai tinggi tersimpan.
  const fx = el.fx;
  const filters = fx && el.type !== "text" ? [fx.shadow ? `drop-shadow(0 ${u(fx.shadow / 3)} ${u(fx.shadow)} ${fx.shadowColor})` : "", fx.blur ? `blur(${u(fx.blur)})` : ""].filter(Boolean).join(" ") : "";
  return {
    position: "absolute", left: u(el.x), top: u(el.y), width: u(el.w), height: autoHeight(el) ? undefined : u(el.h),
    transform: el.rot && el.type !== "asset" ? `rotate(${el.rot}deg)` : undefined, opacity: el.opacity, zIndex,
    filter: filters || undefined, mixBlendMode: fx && fx.blend !== "normal" ? fx.blend : undefined,
  };
}

export function PageCanvas({ page, vars, ctx, children, className = "", id, style, measure = true }: { page: Page; vars: TextVars; ctx: WidgetCtx; children?: ReactNode | ((els: El[]) => ReactNode); className?: string; id?: string; style?: CSSProperties; measure?: boolean }) {
  if (page.bg.kind === "image") {
    const img = photoOf(page.bg.image, ctx);
    page = img ? { ...page, bg: { ...page.bg, image: img } } : { ...page, bg: { kind: "color", color: page.bg.color } };
  }
  const ref = useRef<HTMLElement>(null);
  const [measured, setMeasured] = useState<ReadonlyMap<string, number>>(new Map());
  const layout = useMemo(() => layoutPage(page, vars, measure ? measured : new Map()), [page, vars, measured, measure]);
  // Measure untransformed boxes, including webfont changes and live RSVP/wishes updates.
  // Reflow is shared by the editor, thumbnails and published invitations; the saved document is untouched.
  useLayoutEffect(() => {
    if (!measure) return;
    const sec = ref.current;
    if (!sec) return;
    let active = true;
    const fit = () => {
      if (!active || !sec.clientWidth) return;
      const unit = sec.clientWidth / BASE_W;
      const next = new Map<string, number>();
      sec.querySelectorAll<HTMLElement>(":scope > [data-tr-inner] > [data-el]").forEach(n => {
        const el = page.els.find(e => e.id === n.dataset.el);
        if (el && grows(el) && (!page.fixed || el.type === "widget")) next.set(el.id, (parseFloat(getComputedStyle(n).height) || n.offsetHeight) / unit);
      });
      setMeasured(previous => next.size === previous.size && [...next].every(([key, h]) => Math.abs(h - (previous.get(key) ?? 0)) < 1) ? previous : next);
    };
    fit();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    ro?.observe(sec);
    sec.querySelectorAll(":scope > [data-tr-inner] > [data-el]").forEach(n => ro?.observe(n));
    void document.fonts?.ready.then(fit);
    const fonts = typeof document !== "undefined" ? document.fonts : null;
    if (fonts && typeof fonts.addEventListener === "function") fonts.addEventListener("loadingdone", fit);
    return () => {
      active = false;
      ro?.disconnect();
      if (fonts && typeof fonts.removeEventListener === "function") fonts.removeEventListener("loadingdone", fit);
    };
  }, [page.els, page.fixed, measure]);
  const pattern = page.bg.kind === "pattern";
  const tr = page.transition && page.transition !== "none" && page.transition !== "stack" ? page.transition : undefined;
  return (
    <section ref={ref} id={id} data-page={page.id} data-tr={tr} className={`relative isolate w-full overflow-hidden ${className}`}
      style={{ height: u(layout.height), perspective: page.els.some((el) => el.anim?.scroll === "depth" || el.anim?.scroll === "unfold") ? u(1100) : undefined, ...(pattern ? { backgroundColor: page.bg.color } : backgroundStyle(page)), ...style }}>
      {/* Latar tetap di section (tidak ikut transisi), jadi saat isi membesar/naik tidak ada celah yang memperlihatkan halaman lain. */}
      {!ctx.editing && page.anchors?.map(anchor => <span key={anchor} id={anchor} className="pointer-events-none absolute left-0 top-0" />)}
      {pattern && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ ...backgroundStyle(page), backgroundColor: "transparent", opacity: page.bg.kind === "pattern" ? page.bg.opacity : 1 }} />}
      <div data-tr-inner className="absolute inset-0">
        {typeof children === "function" ? children(layout.els) : children ?? layout.els.map((el, index) => (
          <div key={el.id} data-el={el.id} data-kind={el.type} style={{ ...elementBox(el, el.action?.kind === "maps" ? layout.els.length + index + 1 : index + 1), ...(!el.action && el.type !== "widget" ? { pointerEvents: "none" } : {}) }}>
            <MotionLayers el={el}><ElementControl el={el} vars={vars} ctx={ctx} /></MotionLayers>
          </div>
        ))}
      </div>
    </section>
  );
}

function ElementControl({ el, vars, ctx }: { el: El; vars: TextVars; ctx: WidgetCtx }) {
  const body = <ElementBody el={el} vars={vars} ctx={ctx} />;
  const action = el.action;
  if (!action) return body;
  const control = "relative block h-full w-full text-inherit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
  // A copied pill has separate text, icon, and background layers. Make its label
  // an accessible control, with room around the glyphs to tap the pill.
  const hit = el.type === "text" && <span aria-hidden className="absolute left-1/2 top-1/2 h-[max(100%,44px)] w-[calc(100%+1.5rem)] -translate-x-1/2 -translate-y-1/2" />;
  if (action.kind === "maps") {
    const href = eventMapsUrl(ctx.event, action.venue);
    if (!href) return body;
    const name = action.venue === "akad" ? "Google Maps Akad Nikah" : action.venue === "reception" ? "Google Maps Resepsi" : "Buka Google Maps";
    return <a href={href} aria-label={name} data-canvas-maps={action.venue} className={control}>
      {body}
      {action.hit ? <span aria-hidden className="absolute" style={{ left: u(action.hit.x), top: u(action.hit.y), width: u(action.hit.w), height: u(action.hit.h) }} /> : hit}
    </a>;
  }
  if (action.kind === "link") {
    return <a className={control} href={action.href} target={action.newTab ? "_blank" : undefined} rel={action.newTab ? "noopener noreferrer" : undefined}>{body}{hit}</a>;
  }
  if (action.kind === "open" && ctx.onOpen) return <button type="button" className={control} onClick={ctx.onOpen}>{body}{hit}</button>;
  if (action.kind === "photo" && el.type === "image") {
    const src = photoOf(el.props.src, ctx);
    if (src && ctx.onPhoto) return <button type="button" className={control} aria-label="Perbesar foto kenangan" onClick={() => ctx.onPhoto?.(src)}>{body}</button>;
  }
  return body;
}

/** Pembungkus halaman: lebar maksimal seukuran HP, satuan --u dihitung dari lebar wadah lewat container query. */
export const STAGE_STYLE: CSSProperties = { containerType: "inline-size" };
export const UNIT_STYLE = { "--u": `calc(100cqw / ${BASE_W})` } as CSSProperties;

export function makeVars(ctx: WidgetCtx): TextVars {
  const e = ctx.event;
  const d = new Date(e.eventDate);
  const opt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: e.timezone, ...o }).format(d);
  return {
    pria: e.groomName, wanita: e.brideName, tanggal: opt({ day: "numeric", month: "long", year: "numeric" }), hari: opt({ weekday: "long" }),
    jam: e.akadTime || e.receptionTime || opt({ hour: "2-digit", minute: "2-digit" }), tamu: ctx.guest?.name || ctx.guestName || "Tamu Undangan", lokasi: e.venue, alamat: e.address, ortu_pria: e.groomParents || "Bapak & Ibu", ortu_wanita: e.brideParents || "Bapak & Ibu",
  };
}
