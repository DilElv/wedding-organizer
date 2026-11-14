"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown, ArrowUp, BookOpen, CalendarDays, Check, ChevronDown, Copy, Eye, EyeOff, Gift, Hand, Heart, Image as ImageIcon, Images, Layers, LayoutTemplate,
  Loader2, MapPin, MessageCircleHeart, Monitor, Palette, Phone, Plus, Quote, Radio, Send, Smartphone, Sparkles, Tablet, Timer, Trash2, Type, Users, Video, type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/dialog";
import { DEFAULT_STYLE, type Design, type SectionData, type SectionType, type TemplateKey } from "@/components/invitation/design";
import { PRESETS, TEMPLATE_KEYS } from "@/components/invitation/presets";
import { CulturalEmblem, type Culture } from "@/components/invitation/cultural";
import { isLuxeKey, LUXE_KEYS, LUXE_VARIANTS } from "@/components/invitation/luxe/catalog";
import { LuxeArtwork } from "@/components/invitation/luxe/artwork";
import { SECTION_DEFS, SECTION_ORDER } from "@/components/invitation/registry";
import { saveInvitation, setTemplateVisibility } from "@/app/(dashboard)/events/builder-actions";
import { switchTemplate } from "@/components/invitation/resolve";
import { SectionSettings, type FocusRequest } from "./section-settings";
import { ThemePanel } from "./theme-panel";
import { EventDataEditor, type EventData, type SaveState } from "./event-data";
import type { EnvelopeRow, StoryRow } from "@/app/(dashboard)/events/data-actions";

const ICONS: Record<string, LucideIcon> = { BookOpen, Hand, Quote, Users, Timer, CalendarDays, MapPin, Heart, Images, Video, Radio, Send, MessageCircleHeart, Gift, Phone, Sparkles, Type, Image: ImageIcon };
const uid = () => `s${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
type Status = "saved" | "saving" | "error";
type Device = "phone" | "tablet" | "desktop";
const WIDTH: Record<Device, number> = { phone: 390, tablet: 768, desktop: 1180 };
const CULTURE_MARK: Partial<Record<TemplateKey, Culture>> = {
  MINANGKABAU: "minang", JAVANESE: "jawa", SUNDANESE: "sunda", BETAWI: "betawi", BALINESE: "bali", BUGIS: "bugis",
};

type Props = { eventId: string; slug: string; initialTemplate: TemplateKey; initialDesign: Design; initialSections: SectionData[]; eventData: EventData; envelopes: EnvelopeRow[]; story: StoryRow[]; hiddenTemplates: string[] };

export function InviteEditor({ eventId, slug, initialTemplate, initialDesign, initialSections, eventData, envelopes, story, hiddenTemplates: initialHidden }: Props) {
  const [template, setTemplate] = useState<TemplateKey>(initialTemplate);
  const [design, setDesign] = useState(initialDesign);
  const [sections, setSections] = useState(initialSections);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<"bagian" | "tema" | "data">("bagian");
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<Device>("phone");
  const [status, setStatus] = useState<Status>("saved");
  const [dialog, setDialog] = useState<"template" | "add" | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [hiddenTemplates, setHiddenTemplates] = useState<string[]>(initialHidden);
  const [showHidden, setShowHidden] = useState(false);
  const [note, setNote] = useState("");
  const [focusReq, setFocusReq] = useState<FocusRequest | undefined>(undefined);
  const patches = useRef<Record<string, unknown>>({});

  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const snapshot = useRef(JSON.stringify({ design: initialDesign, sections: initialSections, template: initialTemplate }));
  const seq = useRef(0);

  const post = useCallback((message: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({ source: "javiera-editor", ...message }, window.location.origin), []);

  const onPatch = useCallback((patch: Record<string, unknown>) => { patches.current = { ...patches.current, ...patch }; post({ type: "event", patch }); }, [post]);
  const onDataStatus = useCallback((state: SaveState, message?: string) => {
    setNote(state === "incomplete" || state === "error" ? message ?? "" : "");
    setStatus(state === "saving" ? "saving" : state === "error" ? "error" : "saved");
  }, []);

  // Pratinjau: kirim keadaan terbaru setiap ada perubahan, tanpa memuat ulang.
  useEffect(() => { if (ready.current) post({ type: "update", template, design, sections }); }, [design, sections, template, post]);
  // Jabat tangan yang tahan urutan muat: bila sinyal siap dari pratinjau terlewat (iframe selesai sebelum editor terhidrasi), editor terus memanggil sampai dijawab.
  useEffect(() => {
    const timer = window.setInterval(() => { if (ready.current) window.clearInterval(timer); else post({ type: "ping" }); }, 400);
    return () => window.clearInterval(timer);
  }, [post]);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.data?.source !== "javiera-preview") return;
      if (event.data.type === "select" && typeof event.data.id === "string") {
        // Teks diklik di pratinjau: buka bagiannya dan fokuskan kolom isinya.
        setTab("bagian"); setView("edit"); setSelected(event.data.id);
        setFocusReq({ key: typeof event.data.key === "string" ? event.data.key : null, n: Date.now() });
        return;
      }
      if (event.data.type !== "ready") return;
      ready.current = true;
      post({ type: "update", template, design, sections });
      if (Object.keys(patches.current).length) post({ type: "event", patch: patches.current });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  });

  // Simpan otomatis 900 ms setelah perubahan terakhir.
  useEffect(() => {
    const current = JSON.stringify({ design, sections, template });
    if (current === snapshot.current) return;
    setStatus("saving");
    const run = ++seq.current;
    const timer = setTimeout(async () => {
      const result = await saveInvitation(eventId, template, design, sections);
      if (run !== seq.current) return;
      if (result.ok) { snapshot.current = current; setStatus("saved"); } else { setStatus("error"); toast.error(result.message || "Gagal menyimpan."); }
    }, 900);
    return () => clearTimeout(timer);
  }, [design, sections, template, eventId]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (status !== "saved") event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  const select = (id: string | null) => { setSelected(id); if (id) post({ type: "focus", id }); };
  const patch = (id: string, next: SectionData) => setSections((list) => list.map((s) => (s.id === id ? next : s)));
  const move = (id: string, delta: number) => setSections((list) => {
    const i = list.findIndex((s) => s.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= list.length) return list;
    const copy = [...list];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  });
  const applyColors = (colors: Pick<SectionData["style"], "ink" | "accent" | "card" | "btn">) => { setSections((list) => list.map((s) => ({ ...s, style: { ...s.style, ...colors } }))); toast.success("Warna diterapkan ke semua bagian."); };
  const duplicate = (section: SectionData) => setSections((list) => {
    const i = list.findIndex((s) => s.id === section.id);
    const clone = { ...section, id: uid(), content: { ...section.content }, style: { ...section.style } };
    const copy = [...list];
    copy.splice(i + 1, 0, clone);
    setSelected(clone.id);
    return copy;
  });
  const remove = (section: SectionData) => {
    if (!window.confirm(`Hapus bagian "${SECTION_DEFS[section.type].label}"?`)) return;
    setSections((list) => list.filter((s) => s.id !== section.id));
    if (selected === section.id) setSelected(null);
  };
  const add = (type: SectionType) => {
    const def = SECTION_DEFS[type];
    const section: SectionData = { id: uid(), type, variant: def.variants[0].value, visible: true, content: { ...def.defaults }, style: { ...DEFAULT_STYLE } };
    setSections((list) => {
      const at = selected ? list.findIndex((s) => s.id === selected) + 1 : list.length;
      const closing = list.findIndex((s) => s.type === "closing");
      const index = type === "cover" ? 0 : selected ? at : closing >= 0 ? closing : list.length;
      const copy = [...list];
      copy.splice(index, 0, section);
      return copy;
    });
    setSelected(section.id);
    setDialog(null);
    setTab("bagian");
    setTimeout(() => post({ type: "focus", id: section.id }), 120);
  };

  const choosePreset = async (key: TemplateKey) => {
    if (!window.confirm(`Ganti ke template "${PRESETS[key].label}"? Warna, huruf, dan susunan bagian akan diganti. Data acara (nama, foto, tanggal) tidak berubah.`)) return;
    const next = switchTemplate(key, sections);
    if (next.length > 40) return toast.error("Maksimal 40 bagian. Kurangi bagian terlebih dahulu.");
    setTemplate(key); setDesign(PRESETS[key].design); setSections(next); setSelected(null);
    setDialog(null);
    post({ type: "replay" });
    toast.success(`Template ${PRESETS[key].label} diterapkan ke draft.`);
  };

  const publishDesign = async () => {
    setPublishing(true);
    try {
      const result = await saveInvitation(eventId, template, design, sections, true);
      if (!result.ok) throw new Error(result.message);
      toast.success("Desain diterbitkan. Status aktif/nonaktif undangan tetap mengikuti pengaturan proyek.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menerbitkan desain."); }
    finally { setPublishing(false); }
  };

  const changeTemplateVisibility = async (key: TemplateKey, hidden: boolean) => {
    if (hidden && key === template) {
      toast.error("Ganti ke template lain dulu sebelum menghapus template yang sedang dipakai.");
      return;
    }
    if (hidden && !window.confirm(`Hapus template "${PRESETS[key].label}" dari galeri? Proyek yang sudah memakainya tetap aman dan template bisa dipulihkan.`)) return;
    const result = await setTemplateVisibility(key, hidden);
    if (!result.ok || !result.hidden) return toast.error(result.message || "Gagal mengubah galeri template.");
    setHiddenTemplates(result.hidden);
    if (hidden) { setShowHidden(true); toast.success("Template dihapus dari galeri."); }
    else toast.success("Template dipulihkan ke galeri.");
  };

  const cover = sections.find((s) => s.type === "cover");
  const used = useMemo(() => new Set(sections.map((s) => s.type)), [sections]);
  const visibleTemplateKeys = TEMPLATE_KEYS.filter((key) => !hiddenTemplates.includes(key));
  const templateKeys = showHidden ? TEMPLATE_KEYS.filter((key) => hiddenTemplates.includes(key)) : visibleTemplateKeys;

  const editor = (
    <div className="min-w-0">
      <div role="tablist" aria-label="Bagian editor" className="mb-4 flex gap-1 rounded-2xl border bg-white p-1">
        {([["bagian", "Bagian", Layers], ["tema", "Tema", Palette], ["data", "Data acara", CalendarDays]] as const).map(([value, label, Icon]) => (
          <button key={value} type="button" role="tab" aria-selected={tab === value} onClick={() => setTab(value)}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-colors ${tab === value ? "bg-ink text-pearl" : "text-slate-600 hover:bg-pearl-2"}`}><Icon size={16} aria-hidden />{label}</button>
        ))}
      </div>

      {tab === "bagian" && (
        <div className="grid gap-3">
          <ul className="grid gap-2">
            {sections.map((section, index) => {
              const def = SECTION_DEFS[section.type];
              const Icon = ICONS[def.icon] ?? Sparkles;
              const open = selected === section.id;
              return (
                <li key={section.id} className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${open ? "border-gold shadow-md" : ""} ${section.visible ? "" : "opacity-60"}`}>
                  <div className="flex items-center gap-1 pr-1">
                    <button type="button" onClick={() => select(open ? null : section.id)} aria-expanded={open} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 text-left">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-deep"><Icon size={17} aria-hidden /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{def.label}</span><span className="block truncate text-xs text-slate-500">{def.variants.find((v) => v.value === section.variant)?.label ?? ""}{section.visible ? "" : " · disembunyikan"}</span></span>
                      <ChevronDown size={17} className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
                    </button>
                    <div className="flex shrink-0 items-center">
                      <Mini label="Naikkan" disabled={index === 0} onClick={() => move(section.id, -1)}><ArrowUp size={16} /></Mini>
                      <Mini label="Turunkan" disabled={index === sections.length - 1} onClick={() => move(section.id, 1)}><ArrowDown size={16} /></Mini>
                      <Mini label={section.visible ? "Sembunyikan" : "Tampilkan"} onClick={() => patch(section.id, { ...section, visible: !section.visible })}>{section.visible ? <Eye size={16} /> : <EyeOff size={16} />}</Mini>
                    </div>
                  </div>
                  {open && (
                    <>
                      <SectionSettings section={section} eventId={eventId} onChange={(next) => patch(section.id, next)} focus={focusReq} onApplyColors={applyColors} />
                      <div className="flex items-center justify-between gap-2 border-t bg-white px-3 py-2">
                        {!def.once ? <button type="button" onClick={() => duplicate(section)} className="inline-flex min-h-10 items-center gap-2 px-2 text-sm font-semibold text-slate-600"><Copy size={15} /> Gandakan</button> : <span />}
                        <button type="button" onClick={() => remove(section)} className="inline-flex min-h-10 items-center gap-2 px-2 text-sm font-semibold text-rose-600"><Trash2 size={15} /> Hapus bagian</button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={() => setDialog("add")} className="btn-secondary !min-h-14 border-dashed text-gold-deep"><Plus size={18} aria-hidden /> Tambah bagian</button>
        </div>
      )}

      {tab === "tema" && <>
        <button type="button" className="btn-secondary mb-4" onClick={() => { if (window.confirm("Reset warna, huruf, ornamen, dan gerak ke bawaan template?")) setDesign(PRESETS[template].design); }}>Reset desain template</button>
        <ThemePanel design={design} onChange={setDesign} eventId={eventId} onReplay={() => post({ type: "replay" })} />
      </>}
      {tab === "data" && <EventDataEditor eventId={eventId} initial={eventData} envelopes={envelopes} story={story} onPatch={onPatch} onStatus={onDataStatus} />}
    </div>
  );

  const preview = (
    <div className="flex min-h-0 flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Ukuran pratinjau" className="hidden rounded-xl border bg-white p-1 xl:inline-flex">
          {([["phone", Smartphone, "HP"], ["tablet", Tablet, "Tablet"], ["desktop", Monitor, "Komputer"]] as const).map(([value, Icon, label]) => (
            <button key={value} type="button" onClick={() => setDevice(value)} aria-pressed={device === value} aria-label={label} title={label} className={`grid h-10 w-11 place-items-center rounded-lg ${device === value ? "bg-ink text-pearl" : "text-slate-500 hover:bg-pearl-2"}`}><Icon size={18} /></button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {cover && <button type="button" onClick={() => post({ type: "close" })} className="btn-secondary !min-h-10 !px-3 text-sm">Lihat sampul</button>}
          <a href={`/invite/${slug}?preview=1`} target="_blank" rel="noreferrer" className="btn-secondary !min-h-10 !px-3 text-sm">Preview layar penuh</a>
        </div>
      </div>
      <div className="grid min-h-0 flex-1 place-items-start justify-center overflow-auto rounded-3xl bg-slate-200/70 p-3 sm:p-5">
        <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-ink bg-white shadow-2xl" style={{ width: "100%", maxWidth: WIDTH[device] }}>
          <iframe ref={frame} title="Pratinjau undangan" src={`/invite/${slug}?preview=1`} className="block h-[calc(100vh-15rem)] min-h-[34rem] w-full" onLoad={() => { ready.current = true; post({ type: "update", template, design, sections }); if (Object.keys(patches.current).length) post({ type: "event", patch: patches.current }); }} />
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => setDialog("template")} className="btn-secondary"><LayoutTemplate size={17} aria-hidden /> Template: <b>{PRESETS[template].label}</b></button>
        <button type="button" disabled={publishing || status !== "saved"} onClick={publishDesign} className="btn-primary">{publishing ? "Menerbitkan…" : "Terbitkan desain"}</button>
        <div role="status" aria-live="polite" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium ring-1 ring-slate-200">
          {status === "saving" ? <><Loader2 size={15} className="animate-spin text-gold-deep" /> Menyimpan...</> : status === "error" ? <span className="text-rose-600">{note || "Gagal menyimpan, coba ubah lagi"}</span> : note ? <span className="text-amber-700">{note}</span> : <><Check size={15} className="text-emerald-600" /> Tersimpan otomatis</>}
        </div>
      </div>

      <p className="mb-4 text-sm text-slate-600">Tema dan susunan bagian tersimpan sebagai draft. Klik Terbitkan desain untuk memperbarui undangan. Data acara disimpan langsung ke proyek.</p>
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border bg-white p-1 xl:hidden" role="tablist" aria-label="Tampilan">
        {(["edit", "preview"] as const).map((value) => (
          <button key={value} type="button" role="tab" aria-selected={view === value} onClick={() => setView(value)} className={`min-h-11 rounded-xl text-sm font-semibold ${view === value ? "bg-ink text-pearl" : "text-slate-600"}`}>{value === "edit" ? "Edit" : "Pratinjau"}</button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
        <div className={`${view === "edit" ? "block" : "hidden"} xl:block xl:max-h-[calc(100vh-9rem)] xl:overflow-y-auto xl:pr-2`}>{editor}</div>
        <div className={`${view === "preview" ? "block" : "hidden"} xl:sticky xl:top-4 xl:block xl:h-[calc(100vh-9rem)] xl:self-start`}>{preview}</div>
      </div>

      <Dialog open={dialog === "add"} onClose={() => setDialog(null)} title="Tambah bagian" description={selected ? "Bagian baru muncul setelah bagian yang sedang dipilih." : "Bagian baru muncul sebelum penutup."} wide>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SECTION_ORDER.map((type) => {
            const def = SECTION_DEFS[type];
            const Icon = ICONS[def.icon] ?? Sparkles;
            const blocked = def.once && used.has(type);
            return (
              <li key={type}>
                <button type="button" disabled={blocked} onClick={() => add(type)} className="flex min-h-16 w-full items-start gap-3 rounded-2xl border bg-white p-3 text-left transition-colors hover:border-gold disabled:cursor-not-allowed disabled:opacity-45">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-deep"><Icon size={18} aria-hidden /></span>
                  <span><span className="block font-semibold">{def.label}</span><span className="block text-xs text-slate-500">{blocked ? "Sudah ada di undangan" : def.description}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
      </Dialog>

      <Dialog open={dialog === "template"} onClose={() => setDialog(null)} title="Pilih template" description="Setiap template adalah titik awal. Semua warna, huruf, dan bagian tetap bisa Anda ubah." wide>
        {hiddenTemplates.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-pearl-2/60 px-3 py-2">
            <p className="text-xs text-slate-600">{showHidden ? "Template yang dihapus dari galeri. Pulihkan untuk memakainya lagi." : `${hiddenTemplates.length} template dihapus dari galeri.`}</p>
            <button type="button" onClick={() => setShowHidden((value) => !value)} className="btn-secondary !min-h-9 !px-3 text-xs">
              {showHidden ? "Kembali ke galeri" : "Lihat template dihapus"}
            </button>
          </div>
        )}
        {templateKeys.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">Belum ada template di daftar ini.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {templateKeys.map((key) => {
              const p = PRESETS[key];
              const c = p.design.palette;
              const mark = CULTURE_MARK[key];
              return (
                <li key={key} className={`overflow-hidden rounded-2xl border ${template === key ? "border-gold ring-2 ring-gold/40" : ""}`}>
                  <div className="relative isolate grid grid-cols-[1fr_auto] gap-3 overflow-hidden p-4" style={{ background: c.bg, color: c.ink }}>
                    {isLuxeKey(key) && <LuxeArtwork variant={LUXE_VARIANTS[LUXE_KEYS.indexOf(key)]} className="pointer-events-none absolute -right-8 bottom-0 -z-10 h-48 w-36 opacity-35"/>}
                    <div>
                      {mark && <div className="mb-2 flex items-center gap-2"><CulturalEmblem culture={mark} className="h-11 w-11" style={{ color: c.accent }} /><span className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ borderColor: `${c.accent}66`, color: c.accent }}>Nusantara</span></div>}
                      <p className="text-2xl leading-tight" style={{ fontFamily: `"${p.design.fonts.display}", serif` }}>{eventData.groomName} &amp; {eventData.brideName}</p>
                      <p className="mt-1 text-xs" style={{ color: c.muted, fontFamily: `"${p.design.fonts.body}", sans-serif` }}>{eventData.venue}</p>
                      <span className="mt-3 inline-block px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest" style={{ background: c.btn, color: c.onBtn, borderRadius: p.design.button === "pill" ? 999 : p.design.button === "soft" ? 8 : 0 }}>Buka</span>
                    </div>
                    <div className="flex flex-col overflow-hidden rounded-lg border" style={{ borderColor: `${c.accent}66` }} aria-hidden>{[c.bg, c.surface, c.accent, c.deep].map((color) => <span key={color} className="h-5 w-9" style={{ background: color }} />)}</div>
                    <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${p.design.fonts.display.replace(/ /g, "+")}&family=${p.design.fonts.body.replace(/ /g, "+")}&display=swap`} />
                  </div>
                  <div className="grid gap-2 p-4">
                    <p className="font-bold">{p.label}</p>
                    <p className="text-sm text-slate-600">{p.mood}</p>
                    <ul className="flex flex-wrap gap-1.5">{p.tags.map((tag) => <li key={tag} className="rounded-full bg-pearl-2 px-2.5 py-0.5 text-xs text-slate-600">{tag}</li>)}</ul>
                    <a href={`/invite/${slug}?preview=1&template=${key}`} target="_blank" rel="noreferrer" className="btn-secondary"><Eye size={15}/> Preview template</a>
                    {showHidden ? (
                      <button type="button" onClick={() => changeTemplateVisibility(key, false)} className="mt-1 btn-secondary">
                        Pulihkan template
                      </button>
                    ) : (
                      <div className="mt-1 flex flex-wrap gap-2">
                        <button type="button" disabled={publishing} onClick={() => choosePreset(key)} className={`min-w-[9rem] flex-1 ${template === key ? "btn-secondary" : "btn-primary"}`}>
                          {template === key ? "Terapkan ulang" : "Gunakan template ini"}
                        </button>
                        <button type="button" disabled={publishing || template === key} onClick={() => changeTemplateVisibility(key, true)} title={template === key ? "Ganti template dulu untuk menghapus template ini" : "Hapus template dari galeri"} className="btn-secondary !px-3 text-sm">
                          <Trash2 size={15} /> Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Dialog>
    </div>
  );
}

function Mini({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className="grid h-10 w-9 place-items-center rounded-lg text-slate-500 hover:bg-pearl-2 hover:text-ink disabled:opacity-30">{children}</button>;
}
