import type { Palette } from "./design";

// Pilihan siap pakai agar pengguna tidak perlu mengisi dari nol.

export const GREETING_PRESETS: { label: string; text: string }[] = [
  { label: "Formal", text: "Halo {nama}, dengan penuh kebahagiaan kami mengundang Anda untuk hadir dan berbagi doa di hari istimewa kami." },
  { label: "Islami", text: "Assalamu'alaikum {nama}, dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda untuk hadir pada acara pernikahan kami." },
  { label: "Santai", text: "Halo {nama}! Kami akan sangat senang bila Anda bisa hadir dan merayakan hari spesial kami bersama-sama." },
];

export const CLOSING_PRESETS: { label: string; text: string }[] = [
  { label: "Formal", text: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu." },
  { label: "Islami", text: "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami ucapkan terima kasih. Semoga Allah SWT membalas segala kebaikan Anda. Wassalamu'alaikum Wr. Wb." },
  { label: "Santai", text: "Terima kasih sudah meluangkan waktu. Kehadiran dan doa Anda adalah hadiah terindah untuk kami." },
];

export const QUOTE_PRESETS: { label: string; text: string; source: string }[] = [
  { label: "Islami", source: "QS. Ar-Rum: 21", text: "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang." },
  { label: "Kristiani", source: "1 Korintus 13:4-7", text: "Kasih itu sabar; kasih itu murah hati; ia tidak cemburu. Ia tidak memegahkan diri dan tidak sombong. Ia menutupi segala sesuatu, percaya segala sesuatu, mengharapkan segala sesuatu, sabar menanggung segala sesuatu." },
  { label: "Umum", source: "", text: "Cinta bukan tentang menemukan seseorang yang sempurna, tetapi tentang belajar melihat kesempurnaan dalam ketidaksempurnaan." },
];

export type QuickPalette = { name: string; mood: string; colors: Palette };

export const QUICK_PALETTES: QuickPalette[] = [
  { name: "Gading dan emas", mood: "Hangat dan klasik", colors: { bg: "#fbf7ef", surface: "#ffffff", ink: "#2b2118", muted: "#7a6a58", accent: "#a8781c", deep: "#2b2118", onDeep: "#f6ecd6", btn: "#2b2118", onBtn: "#f6ecd6" } },
  { name: "Marun dan emas", mood: "Megah, adat", colors: { bg: "#fdf6e7", surface: "#fffaf0", ink: "#3b0d0e", muted: "#7c5b4a", accent: "#a8781c", deep: "#4a0a0c", onDeep: "#fdf1d6", btn: "#4a0a0c", onBtn: "#f7e3b8" } },
  { name: "Hitam dan emas", mood: "Dramatis, modern", colors: { bg: "#0c0c0c", surface: "#161616", ink: "#f6f1e6", muted: "#a5a099", accent: "#c9a86a", deep: "#080808", onDeep: "#f7f2e7", btn: "#c9a86a", onBtn: "#141008" } },
  { name: "Biru malam dan emas", mood: "Anggun, berwibawa", colors: { bg: "#0f1b33", surface: "#16264a", ink: "#f5ecd2", muted: "#b9b3a1", accent: "#d6b25e", deep: "#0a1328", onDeep: "#f5ecd2", btn: "#d6b25e", onBtn: "#0a1328" } },
  { name: "Hijau zaitun", mood: "Tenang, alami", colors: { bg: "#faf9f4", surface: "#ffffff", ink: "#233029", muted: "#6a7468", accent: "#8a7448", deep: "#2f4036", onDeep: "#f5f2e9", btn: "#3d5245", onBtn: "#f7f5ec" } },
  { name: "Mawar debu", mood: "Lembut, romantis", colors: { bg: "#fdf3f0", surface: "#ffffff", ink: "#5a3a3f", muted: "#8d6b70", accent: "#b9707a", deep: "#4f6552", onDeep: "#f6efe9", btn: "#b9707a", onBtn: "#ffffff" } },
  { name: "Champagne", mood: "Mewah, netral", colors: { bg: "#f6efe4", surface: "#fffaf2", ink: "#3a2f26", muted: "#86766a", accent: "#b08d57", deep: "#4a3b2e", onDeep: "#f6efe4", btn: "#4a3b2e", onBtn: "#f6efe4" } },
  { name: "Lavender", mood: "Sejuk, dreamy", colors: { bg: "#f7f4fb", surface: "#ffffff", ink: "#3a3350", muted: "#7a7390", accent: "#8f78b8", deep: "#3a3350", onDeep: "#f1ecf8", btn: "#5b4b82", onBtn: "#ffffff" } },
  { name: "Putih dan hitam", mood: "Bersih, editorial", colors: { bg: "#ffffff", surface: "#f5f4f1", ink: "#111111", muted: "#666666", accent: "#b9421f", deep: "#111111", onDeep: "#ffffff", btn: "#111111", onBtn: "#ffffff" } },
  { name: "Hijau botol dan emas", mood: "Berkelas, tradisional", colors: { bg: "#f5f1e6", surface: "#fffdf7", ink: "#17301f", muted: "#586b5d", accent: "#b38b3f", deep: "#14301f", onDeep: "#f2ebd5", btn: "#14301f", onBtn: "#f2ebd5" } },
  { name: "Minang warisan", mood: "Marun, emas antik", colors: { bg: "#3E0A0F", surface: "#521016", ink: "#F2E6C9", muted: "#CDBB9C", accent: "#C9A24B", deep: "#260609", onDeep: "#F5E8CE", btn: "#C9A24B", onBtn: "#2A080B" } },
  { name: "Jawa jati", mood: "Jati dan champagne", colors: { bg: "#1B120D", surface: "#2A1B12", ink: "#F3E7CE", muted: "#C8B79A", accent: "#D6B36A", deep: "#120B07", onDeep: "#F6EBD4", btn: "#D6B36A", onBtn: "#1A1008" } },
  { name: "Sunda sage", mood: "Sage dan melati", colors: { bg: "#F4F5EC", surface: "#FFFFFF", ink: "#2C3A2C", muted: "#6F7C67", accent: "#B08A4A", deep: "#3E513D", onDeep: "#F6F4E8", btn: "#778B62", onBtn: "#FFFDF4" } },
  { name: "Betawi terracotta", mood: "Hangat dan ramai", colors: { bg: "#6E3524", surface: "#7E4230", ink: "#F7EAD6", muted: "#E0C9AE", accent: "#D6A653", deep: "#3E1C12", onDeep: "#F8ECDA", btn: "#D6A653", onBtn: "#3A1A10" } },
  { name: "Bali batu pasir", mood: "Tenang dan natural", colors: { bg: "#EDE3D2", surface: "#F7F0E4", ink: "#2B2620", muted: "#6E6558", accent: "#A77B3F", deep: "#1E1C18", onDeep: "#F2E8D6", btn: "#2B2620", onBtn: "#F7F0E4" } },
  { name: "Bugis zamrud", mood: "Zamrud dan emas", colors: { bg: "#0E3B2E", surface: "#14503E", ink: "#F4E9CC", muted: "#CDBF9E", accent: "#CBA95D", deep: "#08271E", onDeep: "#F6EDD4", btn: "#CBA95D", onBtn: "#0A2A20" } },
];

export type FontPair = { name: string; mood: string; display: string; body: string; script: string };

export const FONT_PAIRS: FontPair[] = [
  { name: "Klasik elegan", mood: "Ramping dan lembut", display: "Cormorant Garamond", body: "Plus Jakarta Sans", script: "Great Vibes" },
  { name: "Mewah tegas", mood: "Kontras tinggi", display: "Playfair Display", body: "Montserrat", script: "Pinyon Script" },
  { name: "Romantis lembut", mood: "Hangat dan ramah", display: "Playfair Display", body: "Nunito Sans", script: "Parisienne" },
  { name: "Editorial modern", mood: "Seperti majalah", display: "Bodoni Moda", body: "Manrope", script: "Bodoni Moda" },
  { name: "Megah klasik", mood: "Berwibawa", display: "Cinzel", body: "Lato", script: "Allura" },
  { name: "Hangat seperti buku", mood: "Mudah dibaca", display: "Lora", body: "Figtree", script: "Sacramento" },
  { name: "Art deco", mood: "Geometris, glamor", display: "Josefin Sans", body: "Jost", script: "Alex Brush" },
  { name: "Anggun ramping", mood: "Tipis dan halus", display: "Italiana", body: "Figtree", script: "Italianno" },
];
