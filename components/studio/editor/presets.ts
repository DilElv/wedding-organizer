// Isi siap pakai untuk panel samping editor: gaya teks, latar, dan palet warna.

import type { Background, TextProps, Theme } from "@/lib/canvas/schema";

export type TextPreset = { name: string; w: number; h: number; props: Partial<TextProps> };

export const TEXT_PRESETS: TextPreset[] = [
  { name: "Nama pasangan (tulisan tangan)", w: 330, h: 80, props: { text: "{pria} & {wanita}", font: "script", size: 48, lineHeight: 1.15 } },
  { name: "Judul besar", w: 330, h: 60, props: { text: "The Wedding", font: "display", size: 42, lineHeight: 1.1 } },
  { name: "Judul", w: 320, h: 44, props: { text: "Akad & Resepsi", font: "display", size: 30, lineHeight: 1.15 } },
  { name: "Label kecil", w: 260, h: 24, props: { text: "SAVE THE DATE", font: "body", size: 13, letterSpacing: 26, weight: 600 } },
  { name: "Tanggal", w: 300, h: 32, props: { text: "{hari}, {tanggal}", font: "display", size: 22 } },
  { name: "Paragraf", w: 320, h: 90, props: { text: "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.", font: "body", size: 15, lineHeight: 1.6 } },
  { name: "Kutipan miring", w: 320, h: 110, props: { text: "“Cinta tidak berupa tatapan satu sama lain, tetapi memandang ke luar bersama ke arah yang sama.”", font: "display", size: 20, italic: true, lineHeight: 1.45 } },
  { name: "Inisial monogram", w: 160, h: 90, props: { text: "R & A", font: "display", size: 54, letterSpacing: 4 } },
  { name: "Nama tamu", w: 300, h: 40, props: { text: "{tamu}", font: "display", size: 26 } },
  { name: "Lokasi", w: 320, h: 50, props: { text: "{lokasi}\n{alamat}", font: "body", size: 14, lineHeight: 1.5 } },
];

export const SOLIDS = ["#fbf7f1", "#ffffff", "#f6efe6", "#f3e4dd", "#efe6d6", "#e8eee6", "#e7edf3", "#1f2a24", "#2b1d16", "#3a1f2b", "#152238", "#0f1f1c"];

export const GRADIENTS: { color: string; color2: string; angle: number }[] = [
  { color: "#fbf7f1", color2: "#f1e2cf", angle: 180 },
  { color: "#fff6f4", color2: "#f2d4d0", angle: 180 },
  { color: "#f4f1e8", color2: "#dfe6d6", angle: 160 },
  { color: "#f6f1ea", color2: "#e2d4bf", angle: 135 },
  { color: "#1f2a24", color2: "#33453a", angle: 180 },
  { color: "#2b1d16", color2: "#5a3a26", angle: 160 },
  { color: "#152238", color2: "#2d3f63", angle: 180 },
  { color: "#3a1f2b", color2: "#6b3346", angle: 180 },
];

/** Latar siap pakai: kombinasi warna dan pola yang sudah serasi. */
export const BG_TEMPLATES: { name: string; bg: Background }[] = [
  { name: "Krem Truntum", bg: { kind: "pattern", color: "#fbf7f1", pattern: "truntum", patternColor: "#b08a4a", scale: 1, opacity: 0.18 } },
  { name: "Kawung Emas", bg: { kind: "pattern", color: "#f6efe3", pattern: "kawung", patternColor: "#b08a4a", scale: 0.8, opacity: 0.16 } },
  { name: "Songket Merah", bg: { kind: "pattern", color: "#5a1621", pattern: "songket", patternColor: "#d4af5a", scale: 1, opacity: 0.35 } },
  { name: "Mega Mendung", bg: { kind: "pattern", color: "#eef2f6", pattern: "mega-mendung", patternColor: "#2f5d8c", scale: 1, opacity: 0.22 } },
  { name: "Bintang Islami", bg: { kind: "pattern", color: "#10322d", pattern: "bintang-islami", patternColor: "#c9a24a", scale: 1, opacity: 0.28 } },
  { name: "Bunga Blush", bg: { kind: "pattern", color: "#fff6f4", pattern: "bunga", patternColor: "#e2a9b0", scale: 1, opacity: 0.3 } },
  { name: "Art Deco Malam", bg: { kind: "pattern", color: "#152238", pattern: "art-deco", patternColor: "#c9a24a", scale: 1.2, opacity: 0.3 } },
  { name: "Parang Cokelat", bg: { kind: "pattern", color: "#f3e8d6", pattern: "parang", patternColor: "#6b4a2b", scale: 1, opacity: 0.14 } },
];

export const PALETTES: { name: string; theme: Partial<Theme> }[] = [
  { name: "Gading Emas", theme: { ink: "#3a2a22", muted: "#7a6a5e", accent: "#b08a4a", bg: "#fbf7f1", surface: "#ffffff", btn: "#3a2a22", onBtn: "#fbf7f1" } },
  { name: "Blush Rosé", theme: { ink: "#4a2c33", muted: "#8a6a70", accent: "#c27b86", bg: "#fff6f4", surface: "#ffffff", btn: "#4a2c33", onBtn: "#fff6f4" } },
  { name: "Sage Taman", theme: { ink: "#2f3a2c", muted: "#6b7765", accent: "#7d8f6a", bg: "#f4f1e8", surface: "#ffffff", btn: "#2f3a2c", onBtn: "#f4f1e8" } },
  { name: "Maroon Minang", theme: { ink: "#3d1218", muted: "#7a4a50", accent: "#b8892f", bg: "#fbf3ea", surface: "#ffffff", btn: "#6b1d28", onBtn: "#fbf3ea" } },
  { name: "Zamrud Islami", theme: { ink: "#14302b", muted: "#55706a", accent: "#c9a24a", bg: "#f5f2ea", surface: "#ffffff", btn: "#14302b", onBtn: "#f5f2ea" } },
  { name: "Biru Malam", theme: { ink: "#152238", muted: "#58657d", accent: "#b9974f", bg: "#f3f4f6", surface: "#ffffff", btn: "#152238", onBtn: "#f3f4f6" } },
];
