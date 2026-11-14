// Aset tambahan Javiera Studio: rangkaian yang disusun dari bunga dan daun dasar,
// plus mandala, geometri Islami, bingkai, pemisah, dan hiasan yang digambar secara parametris.

import type { ReactNode } from "react";
import { foil, leafPath, petalPath, ring, roundPetal, shade, type AssetDef, type AssetCategory } from "./kit";
import { FLOWER_ASSETS } from "./flowers";
import { CULTURE_ASSETS } from "./culture";
import { ORNAMENT_ASSETS } from "./ornaments";

const LIB = new Map([...FLOWER_ASSETS, ...CULTURE_ASSETS, ...ORNAMENT_ASSETS].map((a) => [a.id, a]));
const LEAVES = new Set(["eukaliptus", "pakis", "zaitun", "monstera", "daun-palem", "sulur-daun"]);

/** Menaruh aset dasar di titik tengah (cx, cy) dengan lebar size. Daun memakai warna pendamping. */
function put(id: string, cx: number, cy: number, size: number, rot: number, c1: string, c2: string, uid: string, flip = false): ReactNode {
  const a = LIB.get(id);
  if (!a) return null;
  const w = size, h = (size * a.h) / a.w;
  const leaf = LEAVES.has(id);
  return (
    <g key={uid} transform={`translate(${cx} ${cy}) rotate(${rot})${flip ? " scale(-1 1)" : ""}`}>
      <svg x={-w / 2} y={-h / 2} width={w} height={h} viewBox={`0 0 ${a.w} ${a.h}`} overflow="visible">{leaf ? a.draw(c2, shade(c2, -0.3), uid) : a.draw(c1, c2, uid)}</svg>
    </g>
  );
}

const NAMES: Record<string, string> = { mawar: "Mawar", peony: "Peony", anggrek: "Anggrek", kamboja: "Kamboja", "kembang-sepatu": "Kembang Sepatu", cempaka: "Cempaka", teratai: "Teratai", aster: "Aster", melati: "Melati", tulip: "Tulip" };
const TINT: Record<string, string> = { mawar: "#d98a96", peony: "#e9a8b4", anggrek: "#b58ac9", kamboja: "#f3e3c3", "kembang-sepatu": "#d9534f", cempaka: "#f0d8a0", teratai: "#eab0c0", aster: "#c7a3d9", melati: "#fbf7ee", tulip: "#e88a7d" };

const def = (id: string, name: string, cat: AssetCategory, tags: string, w: number, h: number, draw: AssetDef["draw"], c1?: string, c2?: string): AssetDef => ({ id, name, cat, tags, w, h, draw, c1, c2 });

// ---------- Rangkaian dari bunga dasar ----------

const cornerOf = (f: string): AssetDef =>
  def(`sudut-${f}`, `Sudut ${NAMES[f]}`, "rangkaian", `sudut corner buket ${f}`, 260, 260, (c1, c2, uid) => (
    <g>
      {put("eukaliptus", 150, 52, 110, 75, c1, c2, `${uid}e1`)}
      {put("eukaliptus", 52, 150, 110, 195, c1, c2, `${uid}e2`, true)}
      {put("pakis", 124, 124, 100, 135, c1, c2, `${uid}p`)}
      {put("melati", 168, 92, 46, 0, "#fbf7ee", c2, `${uid}m1`)}
      {put("melati", 92, 168, 46, 30, "#fbf7ee", c2, `${uid}m2`)}
      {put("kuncup", 196, 40, 34, 70, c1, c2, `${uid}k1`)}
      {put("kuncup", 40, 196, 34, 200, c1, c2, `${uid}k2`)}
      {put(f, 80, 80, 140, -15, c1, c2, `${uid}f`)}
    </g>
  ), TINT[f], "#7d8f6a");

const wreathOf = (f: string): AssetDef =>
  def(`lingkar-${f}`, `Lingkar ${NAMES[f]}`, "rangkaian", `wreath lingkaran karangan ${f}`, 240, 240, (c1, c2, uid) => {
    const n = 8;
    return (
      <g>
        <circle cx="120" cy="120" r="92" fill="none" stroke={c2} strokeWidth="1.6" />
        {Array.from({ length: n * 2 }, (_, i) => {
          const a = (i / (n * 2)) * Math.PI * 2;
          return <path key={`l${i}`} d={leafPath(26, 9)} fill={shade(c2, (i % 2) * 0.15)} transform={`translate(${120 + Math.cos(a) * 92} ${120 + Math.sin(a) * 92}) rotate(${(a * 180) / Math.PI + (i % 2 ? 40 : 140)})`} />;
        })}
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          return put(f, 120 + Math.cos(a) * 92, 120 + Math.sin(a) * 92, i % 2 ? 36 : 50, i * 37, c1, c2, `${uid}${i}`);
        })}
      </g>
    );
  }, TINT[f], "#7d8f6a");

const garlandOf = (f: string): AssetDef =>
  def(`untaian-${f}`, `Untaian ${NAMES[f]}`, "rangkaian", `garland swag untaian gantung ${f}`, 380, 150, (c1, c2, uid) => {
    const pts = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return { x: 20 + t * 340, y: 30 + Math.sin(t * Math.PI) * 70 }; });
    return (
      <g>
        <path d="M20 30 Q 190 170 360 30" fill="none" stroke={c2} strokeWidth="1.4" />
        {pts.map((p, i) => <path key={`l${i}`} d={leafPath(24, 8)} fill={c2} transform={`translate(${p.x} ${p.y}) rotate(${i % 2 ? 60 : -60})`} />)}
        {pts.map((p, i) => put(f, p.x, p.y, i % 2 ? 30 : 44, i * 40, i % 2 ? "#fbf7ee" : c1, c2, `${uid}${i}`))}
        {[20, 360].map((x, i) => <g key={x}><path d={`M${x} 30 v 40`} stroke={c2} strokeWidth="1" />{put(f, x, 74, 26, i * 90, c1, c2, `${uid}t${i}`)}</g>)}
      </g>
    );
  }, TINT[f], "#7d8f6a");

const stemOf = (f: string): AssetDef =>
  def(`tangkai-${f}`, `Tangkai ${NAMES[f]}`, "bunga", `tangkai stem batang ${f}`, 120, 260, (c1, c2, uid) => (
    <g>
      <path d="M60 255 C 52 200 70 150 60 80" fill="none" stroke={shade(c2, -0.2)} strokeWidth="2.2" strokeLinecap="round" />
      <path d={leafPath(54, 18)} fill={c2} transform="translate(60 200) rotate(-55)" />
      <path d={leafPath(46, 15)} fill={shade(c2, 0.12)} transform="translate(62 160) rotate(50)" />
      <path d={leafPath(30, 10)} fill={c2} transform="translate(61 120) rotate(-40)" />
      {put(f, 60, 56, 104, 0, c1, c2, `${uid}f`)}
    </g>
  ), TINT[f], "#6f8a5f");

const crescentOf = (f: string, g: string): AssetDef =>
  def(`sabit-${f}`, `Sabit ${NAMES[f]}`, "rangkaian", `bulan sabit crescent lengkung ${f}`, 240, 240, (c1, c2, uid) => (
    <g>
      <path d={`M${120 + Math.cos(Math.PI * 0.5) * 96} ${120 + Math.sin(Math.PI * 0.5) * 96} A96 96 0 0 1 ${120 + Math.cos(Math.PI * 1.5) * 96} ${120 + Math.sin(Math.PI * 1.5) * 96}`} fill="none" stroke={shade(c2, -0.2)} strokeWidth="1.4" />
      {Array.from({ length: 18 }, (_, i) => {
        const a = Math.PI * (0.5 + (i / 17) * 1);
        return <path key={i} d={leafPath(34, 12)} fill={shade(c2, (i % 3) * 0.1)} transform={`translate(${120 + Math.cos(a) * 96} ${120 + Math.sin(a) * 96}) rotate(${(a * 180) / Math.PI + (i % 2 ? 35 : 145)})`} />;
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI * (0.6 + (i / 5) * 0.8);
        return put(i % 2 ? g : f, 120 + Math.cos(a) * 96, 120 + Math.sin(a) * 96, i % 2 ? 34 : 54, i * 50, i % 2 ? "#fbf7ee" : c1, c2, `${uid}${i}`);
      })}
    </g>
  ), TINT[f], "#7d8f6a");

const rowOf = (f: string, g: string): AssetDef =>
  def(`barisan-${f}`, `Barisan ${NAMES[f]}`, "rangkaian", `border bawah barisan rumpun ${f}`, 390, 130, (c1, c2, uid) => (
    <g>
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={leafPath(50 + (i % 3) * 14, 13)} fill={shade(c2, (i % 3) * 0.1)} transform={`translate(${14 + i * 28} 130) rotate(${(i % 2 ? 1 : -1) * (14 + (i % 4) * 8)})`} />)}
      {[40, 110, 195, 280, 350].map((x, i) => put(i % 2 ? g : f, x, 92 - (i % 2) * 8, i === 2 ? 74 : i % 2 ? 44 : 58, i * 25, i % 2 ? "#fbf7ee" : c1, c2, `${uid}${i}`))}
    </g>
  ), TINT[f], "#7d8f6a");

// ---------- Mandala dan geometri ----------

const mandala = (id: string, name: string, layers: [number, number, number, "p" | "r" | "l"][], tags: string): AssetDef =>
  def(id, name, "hiasan", `mandala roset ceplok ${tags}`, 200, 200, (c1, c2, uid) => (
    <g transform="translate(100 100)">
      <defs>{foil(`${uid}f`, c1)}</defs>
      {layers.map(([n, len, r, kind], i) => (
        <g key={i}>{ring(n, kind === "p" ? petalPath(len, len * 0.32) : kind === "r" ? roundPetal(len, len * 0.42) : leafPath(len, len * 0.3), i % 2 ? `url(#${uid}f)` : c2, { r, offset: i % 2 ? 180 / n : 0, stroke: i % 2 ? undefined : shade(c1, -0.2), sw: 0.6 })}</g>
      ))}
      <circle r="10" fill={`url(#${uid}f)`} />
      <circle r="5" fill={c2} />
    </g>
  ), "#b08a4a", "#f3e7d3");

function starPath(n: number, ro: number, ri: number) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? ri : ro, a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  }).join(" ") + "Z";
}

const rosette = (n: number, name: string): AssetDef =>
  def(`roset-${n}`, name, "islami", `islami bintang geometri girih roset ${n}`, 200, 200, (c1, c2, uid) => (
    <g transform="translate(100 100)">
      <defs>{foil(`${uid}f`, c1)}</defs>
      <path d={starPath(n, 96, 96 * Math.cos(Math.PI / n) * 0.78)} fill="none" stroke={`url(#${uid}f)`} strokeWidth="2.4" />
      <path d={starPath(n, 70, 70 * 0.72)} fill={c2} fillOpacity=".35" stroke={`url(#${uid}f)`} strokeWidth="1.6" />
      {Array.from({ length: n }, (_, i) => <line key={i} x1="0" y1="0" x2="0" y2="-70" stroke={c1} strokeWidth=".8" opacity=".6" transform={`rotate(${(360 / n) * i})`} />)}
      <path d={starPath(n, 30, 18)} fill={`url(#${uid}f)`} />
      <circle r="88" fill="none" stroke={c1} strokeWidth=".7" strokeDasharray="2 4" />
    </g>
  ), "#c9a24a", "#14302b");

// ---------- Pemisah ----------

const divider = (id: string, name: string, center: (c1: string, c2: string, uid: string) => ReactNode, line: "single" | "double" | "dots" = "single"): AssetDef =>
  def(id, name, "pemisah", `pemisah divider garis ${name.toLowerCase()}`, 300, 40, (c1, c2, uid) => (
    <g>
      <defs>{foil(`${uid}f`, c1)}</defs>
      {line === "dots"
        ? Array.from({ length: 22 }, (_, i) => (i < 9 || i > 12 ? <circle key={i} cx={12 + i * 13} cy="20" r={1.6 + (i % 2) * 0.8} fill={c1} /> : null))
        : <>
            <path d="M10 20 H118 M182 20 H290" stroke={`url(#${uid}f)`} strokeWidth="1.4" />
            {line === "double" && <path d="M30 25 H118 M182 25 H270" stroke={c1} strokeWidth=".7" opacity=".7" />}
            <circle cx="10" cy="20" r="2.4" fill={c1} /><circle cx="290" cy="20" r="2.4" fill={c1} />
          </>}
      <g transform="translate(150 20)">{center(c1, c2, uid)}</g>
    </g>
  ), "#b08a4a", "#d99aa3");

// ---------- Bingkai ----------

const frame = (id: string, name: string, w: number, h: number, draw: AssetDef["draw"], c1 = "#b08a4a", c2 = "#7d8f6a") =>
  def(id, name, "bingkai", `bingkai frame ${name.toLowerCase()}`, w, h, draw, c1, c2);

export const EXTRA_ASSETS: AssetDef[] = [
  ...["mawar", "peony", "anggrek", "kamboja", "kembang-sepatu", "cempaka", "teratai", "aster"].map(cornerOf),
  ...["mawar", "melati", "aster", "peony"].map(wreathOf),
  ...["mawar", "melati", "kamboja", "cempaka"].map(garlandOf),
  ...["mawar", "anggrek", "kembang-sepatu", "peony", "teratai", "cempaka"].map(stemOf),
  crescentOf("mawar", "melati"), crescentOf("peony", "aster"), crescentOf("kamboja", "melati"),
  rowOf("mawar", "melati"), rowOf("aster", "melati"), rowOf("tulip", "aster"),

  mandala("mandala-teratai", "Mandala Teratai", [[16, 90, 0, "l"], [12, 64, 0, "p"], [8, 40, 0, "r"]], "teratai lotus"),
  mandala("mandala-surya", "Mandala Surya", [[24, 92, 0, "p"], [12, 60, 8, "p"], [12, 34, 0, "r"]], "surya matahari"),
  mandala("ceplok-bunga", "Ceplok Bunga", [[8, 86, 0, "r"], [8, 60, 0, "r"], [8, 32, 0, "p"]], "batik ceplok"),
  mandala("ceplok-bintang", "Ceplok Bintang", [[4, 94, 0, "p"], [8, 66, 0, "p"], [4, 40, 0, "l"]], "batik ceplok bintang"),
  mandala("mandala-kawung", "Mandala Kawung", [[4, 90, 0, "r"], [4, 70, 0, "r"], [8, 36, 0, "p"]], "kawung batik jawa"),
  mandala("roset-emas", "Roset Emas", [[20, 88, 0, "r"], [10, 58, 6, "l"], [10, 30, 0, "p"]], "roset emas"),
  rosette(6, "Bintang Enam"), rosette(8, "Roset Delapan"), rosette(10, "Roset Sepuluh"), rosette(12, "Roset Dua Belas"),
  def("jendela-islami", "Jendela Islami", "islami", "jendela lengkung masjid arch window", 180, 260, (c1, c2, uid) => (
    <g>
      <defs>{foil(`${uid}f`, c1)}</defs>
      <path d="M10 255 V110 C10 60 50 22 90 8 C130 22 170 60 170 110 V255Z" fill={c2} fillOpacity=".18" stroke={`url(#${uid}f)`} strokeWidth="3" />
      <path d="M26 255 V114 C26 72 58 40 90 26 C122 40 154 72 154 114 V255" fill="none" stroke={c1} strokeWidth="1.2" />
      <path d="M90 26 V255 M26 150 H154" stroke={c1} strokeWidth=".8" opacity=".6" />
      <g transform="translate(90 92)"><path d={starPath(8, 22, 14)} fill={`url(#${uid}f)`} /></g>
      <circle cx="90" cy="6" r="4" fill={c1} />
    </g>
  ), "#c9a24a", "#14302b"),

  divider("pemisah-wajik", "Pemisah Wajik", (c1, _c2, uid) => <><path d="M0 -12 L12 0 L0 12 L-12 0Z" fill={`url(#${uid}f)`} /><path d="M-26 0 L-18 -5 L-18 5Z M26 0 L18 -5 L18 5Z" fill={c1} /></>, "double"),
  divider("pemisah-bintang", "Pemisah Bintang", (_c1, _c2, uid) => <path d={starPath(5, 13, 5.5)} fill={`url(#${uid}f)`} />),
  divider("pemisah-melati", "Pemisah Melati", (c1, c2, uid) => <>{put("melati", -22, 0, 22, 0, c2, c1, `${uid}a`)}{put("melati", 0, 0, 30, 20, c2, c1, `${uid}b`)}{put("melati", 22, 0, 22, 40, c2, c1, `${uid}c`)}</>),
  divider("pemisah-mawar", "Pemisah Mawar", (c1, c2, uid) => <>{put("eukaliptus", -26, 0, 26, -90, c1, "#7d8f6a", `${uid}l`)}{put("eukaliptus", 26, 0, 26, 90, c1, "#7d8f6a", `${uid}r`)}{put("mawar", 0, 0, 34, 0, c2, "#7d8f6a", `${uid}m`)}</>, "single"),
  divider("pemisah-mutiara", "Pemisah Mutiara", (c1, _c2, uid) => <><circle r="7" fill={`url(#${uid}f)`} /><circle r="12" fill="none" stroke={c1} strokeWidth="1" /></>, "dots"),
  divider("pemisah-ikal", "Pemisah Ikal", (c1, _c2, uid) => (
    <g fill="none" stroke={`url(#${uid}f)`} strokeWidth="1.6" strokeLinecap="round">
      <path d="M0 0 C -10 -14 -28 -10 -26 0 C -24 8 -14 6 -16 0" /><path d="M0 0 C 10 -14 28 -10 26 0 C 24 8 14 6 16 0" />
      <path d="M0 0 C -6 10 -18 14 -30 10 M0 0 C 6 10 18 14 30 10" /><circle r="3" fill={c1} stroke="none" />
    </g>
  )),

  frame("bingkai-deko", "Bingkai Art Deco", 300, 420, (c1, _c2, uid) => (
    <g fill="none">
      <defs>{foil(`${uid}f`, c1)}</defs>
      <path d="M40 10 H260 L290 40 V380 L260 410 H40 L10 380 V40Z" stroke={`url(#${uid}f)`} strokeWidth="3" />
      <path d="M48 22 H252 L278 48 V372 L252 398 H48 L22 372 V48Z" stroke={c1} strokeWidth="1" />
      {[0, 1, 2, 3].map((i) => <g key={i} transform={[`translate(10 10)`, `translate(290 10) scale(-1 1)`, `translate(10 410) scale(1 -1)`, `translate(290 410) scale(-1 -1)`][i]}>
        {[20, 34, 48].map((r) => <path key={r} d={`M${r} 0 A${r} ${r} 0 0 1 0 ${r}`} stroke={c1} strokeWidth=".9" transform="translate(30 30) rotate(180)" />)}
      </g>)}
      <path d="M150 10 v-6 M130 10 l20 -8 l20 8 M150 410 v6 M130 410 l20 8 l20 -8" stroke={c1} strokeWidth="1.4" />
    </g>
  )),
  frame("bingkai-oval-bunga", "Bingkai Oval Bunga", 280, 380, (c1, c2, uid) => (
    <g>
      <ellipse cx="140" cy="190" rx="118" ry="168" fill="none" stroke={c1} strokeWidth="2" />
      <ellipse cx="140" cy="190" rx="110" ry="160" fill="none" stroke={c1} strokeWidth=".8" />
      {put("buket-sudut", 70, 60, 120, 0, "#d98a96", c2, `${uid}a`)}
      {put("buket-sudut", 210, 320, 120, 180, "#d98a96", c2, `${uid}b`)}
    </g>
  ), "#b08a4a", "#7d8f6a"),
  frame("bingkai-lengkung-bunga", "Bingkai Lengkung Bunga", 300, 420, (c1, c2, uid) => (
    <g>
      <path d="M30 410 V150 C30 70 85 20 150 20 C215 20 270 70 270 150 V410Z" fill="none" stroke={c1} strokeWidth="2.4" />
      <path d="M42 410 V152 C42 80 92 32 150 32 C208 32 258 80 258 152 V410" fill="none" stroke={c1} strokeWidth=".8" />
      {put("karangan-setengah", 150, 36, 200, 0, "#e9a8b4", c2, `${uid}t`)}
      {put("pakis", 36, 360, 90, 20, c1, c2, `${uid}l`)}
      {put("pakis", 264, 360, 90, -20, c1, c2, `${uid}r`, true)}
    </g>
  ), "#b08a4a", "#7d8f6a"),
  frame("bingkai-mutiara", "Bingkai Mutiara", 260, 260, (c1, _c2, uid) => (
    <g>
      <defs>{foil(`${uid}f`, c1)}</defs>
      <circle cx="130" cy="130" r="118" fill="none" stroke={`url(#${uid}f)`} strokeWidth="2.4" />
      {Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return <circle key={i} cx={130 + Math.cos(a) * 106} cy={130 + Math.sin(a) * 106} r={i % 4 ? 1.8 : 3.2} fill={c1} />; })}
      <circle cx="130" cy="130" r="96" fill="none" stroke={c1} strokeWidth=".8" />
    </g>
  )),
  frame("bingkai-islami", "Bingkai Lengkung Islami", 300, 420, (c1, c2, uid) => (
    <g fill="none">
      <defs>{foil(`${uid}f`, c1)}</defs>
      <path d="M20 410 V170 Q20 120 60 100 Q100 80 110 40 Q130 10 150 4 Q170 10 190 40 Q200 80 240 100 Q280 120 280 170 V410Z" stroke={`url(#${uid}f)`} strokeWidth="3" />
      <path d="M34 410 V174 Q34 130 70 112 Q110 92 120 52 Q135 24 150 18 Q165 24 180 52 Q190 92 230 112 Q266 130 266 174 V410" stroke={c1} strokeWidth="1" />
      <g transform="translate(150 70)"><path d={starPath(8, 14, 8)} fill={`url(#${uid}f)`} /></g>
      <path d="M20 360 H280" stroke={c2} strokeWidth=".8" strokeDasharray="3 5" />
    </g>
  ), "#c9a24a", "#14302b"),
  frame("bingkai-garis-tipis", "Bingkai Garis Tipis", 300, 420, (c1, _c2, uid) => (
    <g fill="none">
      <defs>{foil(`${uid}f`, c1)}</defs>
      <rect x="8" y="8" width="284" height="404" stroke={`url(#${uid}f)`} strokeWidth="1.6" />
      <rect x="16" y="16" width="268" height="388" stroke={c1} strokeWidth=".6" />
      {[[8, 8], [292, 8], [8, 412], [292, 412]].map(([x, y]) => <path key={`${x}${y}`} d="M0 -10 L10 0 L0 10 L-10 0Z" fill={c1} transform={`translate(${x} ${y})`} />)}
    </g>
  )),

  def("bintang-gugus", "Gugus Bintang", "hiasan", "bintang stars kilau malam", 200, 160, (c1, _c2, uid) => (
    <g><defs>{foil(`${uid}f`, c1)}</defs>{[[60, 60, 30], [140, 40, 16], [150, 110, 22], [40, 130, 12], [100, 120, 9], [180, 80, 8]].map(([x, y, r], i) => <path key={i} d={starPath(4, r, r * 0.28)} fill={`url(#${uid}f)`} transform={`translate(${x} ${y})`} />)}</g>
  ), "#c9a24a"),
  def("sabit-tipis", "Bulan Sabit Tipis", "islami", "bulan sabit crescent malam", 160, 160, (c1, c2, uid) => (
    <g><defs>{foil(`${uid}f`, c1)}</defs><path d="M110 20 A70 70 0 1 0 110 140 A56 56 0 1 1 110 20Z" fill={`url(#${uid}f)`} /><path d={starPath(5, 10, 4)} fill={c2} transform="translate(124 56)" /></g>
  ), "#c9a24a", "#c9a24a"),
  def("lonceng", "Lonceng Pernikahan", "hiasan", "lonceng bells wedding", 220, 200, (c1, c2, uid) => (
    <g>
      <defs>{foil(`${uid}f`, c1)}</defs>
      {[[-1, 80], [1, 140]].map(([s, x]) => (
        <g key={x} transform={`translate(${x} 70) rotate(${s * 14})`}>
          <path d="M0 -40 C-26 -40 -30 -10 -32 20 C-34 40 -44 48 -44 54 H44 C44 48 34 40 32 20 C30 -10 26 -40 0 -40Z" fill={`url(#${uid}f)`} />
          <circle cy="62" r="8" fill={shade(c1, -0.2)} /><path d="M0 -40 V-56" stroke={c1} strokeWidth="3" />
        </g>
      ))}
      <path d="M70 18 Q110 -2 150 18" fill="none" stroke={c2} strokeWidth="5" strokeLinecap="round" />
      <path d="M110 10 C90 -6 80 20 110 14 C140 20 130 -6 110 10Z" fill={c2} />
    </g>
  ), "#c9a24a", "#d99aa3"),
  def("gelas-bersulang", "Gelas Bersulang", "hiasan", "toast champagne gelas cheers", 200, 220, (c1, c2, uid) => (
    <g fill="none" strokeLinecap="round">
      <defs>{foil(`${uid}f`, c1)}</defs>
      {[[-1, 76], [1, 124]].map(([s, x]) => (
        <g key={x} transform={`translate(${x} 120) rotate(${s * 16})`} stroke={`url(#${uid}f)`} strokeWidth="2.4">
          <path d="M-20 -80 L-16 -20 C-14 -4 14 -4 16 -20 L20 -80Z" fill={c2} fillOpacity=".3" /><path d="M0 -8 V70 M-22 70 H22" />
        </g>
      ))}
      {[[100, 28, 6], [86, 14, 4], [116, 12, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} stroke={c1} strokeWidth="1.2" />)}
    </g>
  ), "#c9a24a", "#f0d8a0"),
  def("hati-ganda", "Hati Ganda", "hiasan", "hati love heart ganda", 200, 160, (c1, c2) => (
    <g>
      <path d="M80 140 C10 96 10 40 46 30 C64 26 76 38 80 50 C84 38 96 26 114 30 C150 40 150 96 80 140Z" fill={c1} />
      <path d="M124 130 C70 96 70 54 98 46 C112 43 121 52 124 61 C127 52 136 43 150 46 C178 54 178 96 124 130Z" fill="none" stroke={c2} strokeWidth="3" />
    </g>
  ), "#c27b86", "#b08a4a"),
];
