// Alat gambar bersama untuk aset SVG Javiera Studio.
// Setiap aset digambar dengan dua warna (c1 utama, c2 pendamping) supaya bisa diwarnai ulang oleh pengguna.

import type { ReactNode } from "react";

export type Draw = (c1: string, c2: string, uid: string) => ReactNode;
export type AssetCategory = "pernikahan" | "bunga" | "daun" | "rangkaian" | "budaya" | "islami" | "bingkai" | "pemisah" | "hiasan" | "latar";
export type AssetDef = {
  id: string;
  name: string;
  cat: AssetCategory;
  tags: string;
  /** viewBox lebar x tinggi; rasio dipakai sebagai ukuran awal saat aset ditambahkan. */
  w: number;
  h: number;
  draw: Draw;
  /** Gambar raster (aset template). Bila ada, thumbnail panel memakai <img> lazy agar ringan. */
  src?: string;
  /** Template Auto-Flex pemilik aset ini; ditampilkan paling atas saat mengedit template tersebut. */
  template?: string;
  /** Warna bawaan yang paling cocok untuk aset ini. */
  c1?: string;
  c2?: string;
};

export const CATEGORY_LABEL: Record<AssetCategory, string> = {
  pernikahan: "Pernikahan", bunga: "Bunga", daun: "Daun", rangkaian: "Rangkaian", budaya: "Budaya Nusantara", islami: "Islami", bingkai: "Bingkai", pemisah: "Pemisah", hiasan: "Hiasan", latar: "Latar & Lanskap",
};

/** Mencampur warna hex dengan putih (t > 0) atau hitam (t < 0). Dipakai untuk gradasi kelopak. */
export function shade(hex: string, t: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const mix = (c: number) => Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t));
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** Gradasi radial kelopak: terang di ujung, pekat di pangkal. */
export function petalGrad(id: string, c: string, light = 0.45, dark = -0.18) {
  return (
    <radialGradient id={id} cx="50%" cy="85%" r="85%">
      <stop offset="0" stopColor={shade(c, dark)} />
      <stop offset="0.55" stopColor={c} />
      <stop offset="1" stopColor={shade(c, light)} />
    </radialGradient>
  );
}

export function linGrad(id: string, a: string, b: string, angle = 90) {
  const rad = (angle * Math.PI) / 180;
  return (
    <linearGradient id={id} x1={0.5 - Math.cos(rad) / 2} y1={0.5 - Math.sin(rad) / 2} x2={0.5 + Math.cos(rad) / 2} y2={0.5 + Math.sin(rad) / 2}>
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );
}

/** Kilau emas: tiga titik warna agar garis dan ornamen terasa seperti foil. */
export function foil(id: string, c: string) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={shade(c, -0.25)} />
      <stop offset="0.35" stopColor={shade(c, 0.35)} />
      <stop offset="0.6" stopColor={c} />
      <stop offset="1" stopColor={shade(c, -0.3)} />
    </linearGradient>
  );
}

/** Kelopak berbentuk tetes: pangkal di (0,0), ujung ke atas sejauh len. */
export const petalPath = (len: number, wid: number, tip = 0.15) =>
  `M0 0 C ${-wid} ${-len * 0.25} ${-wid * 0.9} ${-len * (0.85 - tip)} 0 ${-len} C ${wid * 0.9} ${-len * (0.85 - tip)} ${wid} ${-len * 0.25} 0 0 Z`;

/** Kelopak membulat (peony, mawar). */
export const roundPetal = (len: number, wid: number) =>
  `M0 0 C ${-wid * 1.1} ${-len * 0.2} ${-wid * 1.05} ${-len * 0.95} ${-wid * 0.25} ${-len} Q 0 ${-len * 0.9} ${wid * 0.25} ${-len} C ${wid * 1.05} ${-len * 0.95} ${wid * 1.1} ${-len * 0.2} 0 0 Z`;

/** Daun dengan tulang tengah. */
export const leafPath = (len: number, wid: number) =>
  `M0 0 C ${wid} ${-len * 0.2} ${wid * 0.8} ${-len * 0.75} 0 ${-len} C ${-wid * 0.8} ${-len * 0.75} ${-wid} ${-len * 0.2} 0 0 Z`;

/** Cincin n kelopak di sekitar pusat. */
export function ring(n: number, d: string, fill: string, opts: { offset?: number; scale?: number; stroke?: string; sw?: number; r?: number } = {}) {
  const { offset = 0, scale = 1, stroke, sw = 0.6, r = 0 } = opts;
  return Array.from({ length: n }, (_, i) => (
    <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={stroke ? sw : undefined}
      transform={`rotate(${offset + (360 / n) * i}) translate(0 ${-r}) scale(${scale})`} />
  ));
}

/** Tangkai daun: batang melengkung dengan daun berpasangan. */
export function sprig(len: number, pairs: number, leafLen: number, leafWid: number, stem: string, leaf: string, curve = 0.18) {
  const pts = Array.from({ length: pairs }, (_, i) => {
    const t = (i + 1) / (pairs + 1);
    const y = -len * t;
    const x = Math.sin(t * Math.PI) * len * curve;
    const s = 1 - t * 0.45;
    return { x, y, s };
  });
  return (
    <g>
      <path d={`M0 0 Q ${len * curve * 1.6} ${-len / 2} 0 ${-len}`} fill="none" stroke={stem} strokeWidth={1.2} strokeLinecap="round" />
      {pts.map((p, i) => (
        <g key={i}>
          <path d={leafPath(leafLen * p.s, leafWid * p.s)} fill={leaf} transform={`translate(${p.x} ${p.y}) rotate(-52)`} />
          <path d={leafPath(leafLen * p.s, leafWid * p.s)} fill={leaf} transform={`translate(${p.x} ${p.y}) rotate(48)`} />
        </g>
      ))}
      <path d={leafPath(leafLen * 0.6, leafWid * 0.6)} fill={leaf} transform={`translate(0 ${-len})`} />
    </g>
  );
}

/** Ulang elemen secara simetris ke empat sudut (untuk bingkai). */
export function corners(w: number, h: number, node: (i: number) => ReactNode) {
  const t = [`translate(0 0)`, `translate(${w} 0) scale(-1 1)`, `translate(0 ${h}) scale(1 -1)`, `translate(${w} ${h}) scale(-1 -1)`];
  return t.map((tr, i) => <g key={i} transform={tr}>{node(i)}</g>);
}
