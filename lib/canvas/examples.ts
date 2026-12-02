// Contoh undangan jadi yang selalu tersedia di tab "Desain". Dibuat lengkap (aset, animasi, transisi, pembuka)
// supaya pengguna baru bisa melihat semua fitur bekerja, lalu tinggal mengganti isi dan warnanya.

import type { Background, Doc, Fx, Theme } from "./schema";
import { cx, kit } from "./kit";
import { dress, keratonDress } from "./dress";
import { NUSANTARA } from "./examples-nusantara";
import { immersiveExample } from "./immersive";
import { prianganSenja } from "./priangan";
import { REFERENCE_EXAMPLES } from "./examples-reference";

/** Keraton Emas: Jawa klasik, hijau tua dan emas, pembuka gunungan terbelah. */
export function keratonEmas(): Doc {
  const theme: Theme = {
    display: "Cinzel", body: "Mulish", script: "Pinyon Script",
    ink: "#f5ecd7", muted: "#cfc3a5", accent: "#c9a24a", bg: "#14302b", surface: "#1d3d37", btn: "#c9a24a", onBtn: "#14302b",
  };
  const gold = "#c9a24a", deep = "#14302b", cream = "#f5ecd7", jasmine = "#fbf7ee", leaf = "#5f7d5a";
  const { text, asset, widget, shape, photo, page } = kit(theme, "#1d3d37e6");
  const batik: Background = { kind: "pattern", color: deep, pattern: "kawung", patternColor: gold, scale: 0.9, opacity: 0.1 };
  const parang: Background = { kind: "pattern", color: "#102722", pattern: "parang", patternColor: gold, scale: 1, opacity: 0.08 };
  const glow: Background = { kind: "gradient", color: "#1b3d36", color2: "#0e221e", angle: 180 };
  const goldText: Partial<Fx> = { gold: true };

  return dress({
    v: 1,
    theme,
    opening: { preset: "gunungan", color: deep, color2: gold, ink: cream, asset: "", title: "{pria} & {wanita}", button: "Buka Undangan", photo: true },
    pages: [
      // 1. Sampul
      page([
        asset("bingkai-ukir", 20, 26, 350, 792, gold, leaf, { anim: { in: "fade", dur: 1.6 } }),
        asset("gunungan", cx(118), 74, 118, 165, gold, "#2c5a50", { anim: { in: "bloom", dur: 1.4, loop: "float", speed: 0.6 }, fx: { shadow: 10, shadowColor: "#00000066" } }),
        text(cx(300), 268, 300, "The Wedding of", { size: 13, upper: true, letterSpacing: 30, color: theme.muted }, { anim: { in: "letters", delay: 0.4 } }),
        text(cx(340), 304, 340, "{pria}", { font: "script", size: 64, lineHeight: 1.05, color: gold }, { anim: { in: "blur", dur: 1.3, delay: 0.7 }, fx: goldText }),
        text(cx(80), 384, 80, "&", { font: "display", size: 30, color: cream }, { anim: { in: "zoom", delay: 1 } }),
        text(cx(340), 420, 340, "{wanita}", { font: "script", size: 64, lineHeight: 1.05, color: gold }, { anim: { in: "blur", dur: 1.3, delay: 1.2 }, fx: goldText }),
        asset("pemisah-jawa", cx(240), 520, 240, 38, gold, leaf, { anim: { in: "wipe", dur: 1.2, delay: 1.5 } }),
        text(cx(320), 572, 320, "{hari}, {tanggal}", { font: "display", size: 18, letterSpacing: 8, color: cream }, { anim: { in: "rise", delay: 1.7 } }),
        asset("ronce-melati", -20, 0, 180, 72, jasmine, leaf, { rot: 90, anim: { in: "drop", dur: 1.4, loop: "swing", speed: 0.6 } }),
        asset("ronce-melati", 230, 0, 180, 72, jasmine, leaf, { rot: 90, flipX: true, anim: { in: "drop", dur: 1.4, delay: 0.2, loop: "swing", speed: 0.5 } }),
        widget("guest", cx(280), 640, 280, 110, { anim: { in: "rise", delay: 2 } }),
      ], batik),

      // 1b. Foto sampul dalam gapura lengkung
      page([
        photo("{sampul}", cx(256), 124, 256, 392, "arch", 0, gold, { anim: { in: "wipe", dur: 1.6, scroll: "parallax", amount: 16 } }),
        asset("lengkung-islami", cx(326), 62, 326, 435, gold, "#2c5a50", { anim: { in: "fade", dur: 1.4, delay: 0.3 } }),
        asset("bunga-mendatar", cx(320), 470, 320, 93, "#e9c46a", leaf, { anim: { in: "rise", delay: 0.6, loop: "sway", speed: 0.4 } }),
        text(cx(330), 590, 330, "Dua hati, satu tujuan", { font: "script", size: 42, color: gold }, { anim: { in: "blur", delay: 0.8 }, fx: goldText }),
        text(cx(320), 664, 320, "Dengan penuh syukur kami mengundang Anda menjadi saksi hari bahagia kami.", { size: 14, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 1 } }),
        asset("bintang-gugus", 300, 40, 70, 56, gold, deep, { anim: { in: "fade", loop: "twinkle", speed: 0.5 } }),
      ], glow, "rise"),

      // 2. Ayat
      page([
        asset("mandala-kawung", cx(340), 120, 340, 340, gold, "#2c5a50", { opacity: 0.22, anim: { in: "fade", dur: 2, loop: "spin", speed: 0.5 } }),
        asset("bintang-delapan", cx(64), 90, 64, 64, gold, deep, { anim: { in: "zoom", loop: "twinkle", speed: 0.6 } }),
        text(cx(330), 200, 330, "“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”", { font: "display", size: 19, lineHeight: 1.7, italic: true, color: cream }, { anim: { in: "fade", dur: 1.6, delay: 0.3 } }),
        text(cx(300), 470, 300, "QS. Ar-Rum : 21", { size: 13, upper: true, letterSpacing: 26, color: gold }, { anim: { in: "rise", delay: 0.9 } }),
        asset("pemisah-daun", cx(260), 540, 260, 43, gold, leaf, { anim: { in: "wipe", delay: 1.1 } }),
        text(cx(320), 610, 320, "Atas berkat rahmat Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami dan memohon doa restu Bapak/Ibu/Saudara/i.", { size: 14, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 1.3 } }),
      ], glow, "fade"),

      // 3. Mempelai: foto bulat berbingkai mutiara, nama dan orang tua
      page([
        text(cx(320), 44, 320, "Mempelai", { font: "display", size: 24, letterSpacing: 20, upper: true, color: gold }, { anim: { in: "letters" }, fx: goldText }),
        photo("{foto_pria}", cx(160), 104, 160, 160, "circle", 3, gold, { anim: { in: "zoom", dur: 1.2 } }),
        asset("bingkai-mutiara", cx(196), 86, 196, 196, gold, leaf, { anim: { in: "fade", delay: 0.2, loop: "spin", speed: 0.15 } }),
        text(cx(340), 292, 340, "{pria}", { font: "script", size: 42, color: cream }, { anim: { in: "blur", delay: 0.3 } }),
        text(cx(300), 352, 300, "Putra dari {ortu_pria}", { size: 13, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.4 } }),
        asset("cincin", cx(92), 400, 92, 64, gold, cream, { anim: { in: "zoom", delay: 0.5, loop: "pulse", speed: 0.6 }, fx: { shadow: 12, shadowColor: "#c9a24a55" } }),
        photo("{foto_wanita}", cx(160), 486, 160, 160, "circle", 3, gold, { anim: { in: "zoom", dur: 1.2, delay: 0.5 } }),
        asset("bingkai-mutiara", cx(196), 468, 196, 196, gold, leaf, { anim: { in: "fade", delay: 0.6, loop: "spin", speed: 0.15 } }),
        text(cx(340), 674, 340, "{wanita}", { font: "script", size: 42, color: cream }, { anim: { in: "blur", delay: 0.7 } }),
        text(cx(300), 734, 300, "Putri dari {ortu_wanita}", { size: 13, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.8 } }),
        asset("sulur-jawa", -60, 790, 230, 92, gold, leaf, { opacity: 0.7, anim: { in: "left", delay: 1 } }),
        asset("sulur-jawa", 220, 790, 230, 92, gold, leaf, { opacity: 0.7, flipX: true, anim: { in: "right", delay: 1 } }),
      ], batik, "rise", 900),

      // 4. Hitung mundur dan acara
      page([
        asset("candi-bentar", cx(260), 40, 260, 225, gold, "#2c5a50", { opacity: 0.9, anim: { in: "rise", dur: 1.2 }, fx: { shadow: 8 } }),
        text(cx(320), 268, 320, "Menuju Hari Bahagia", { font: "script", size: 40, color: gold }, { anim: { in: "blur", delay: 0.3 } }),
        widget("countdown", cx(340), 340, 340, 110, { anim: { in: "zoom", delay: 0.5 } }),
        widget("event", cx(340), 476, 340, 310, { anim: { in: "rise", delay: 0.7 } }),
      ], parang, "stack"),

      // 5. Lokasi
      page([
        text(cx(320), 60, 320, "Lokasi Acara", { font: "display", size: 26, letterSpacing: 16, upper: true, color: gold }, { anim: { in: "letters" }, fx: goldText }),
        asset("pemisah-jawa", cx(220), 112, 220, 34, gold, leaf, { anim: { in: "wipe", delay: 0.3 } }),
        text(cx(320), 160, 320, "{lokasi}\n{alamat}", { size: 15, lineHeight: 1.6, color: cream }, { anim: { in: "rise", delay: 0.4 } }),
        widget("map", cx(340), 270, 340, 330, { anim: { in: "zoom", delay: 0.5 }, fx: { shadow: 16, shadowColor: "#00000080" } }),
        asset("payung", 20, 640, 90, 135, gold, "#8a2b2b", { anim: { in: "left", delay: 0.6, loop: "sway", speed: 0.5 } }),
        asset("payung", 280, 640, 90, 135, gold, "#8a2b2b", { flipX: true, anim: { in: "right", delay: 0.6, loop: "sway", speed: 0.45 } }),
        text(cx(170), 690, 170, "Merupakan suatu kehormatan atas kehadiran Anda", { size: 13, lineHeight: 1.6, italic: true, color: theme.muted }, { anim: { in: "fade", delay: 0.9 } }),
      ], glow, "curtain"),

      // 5b. Galeri kolase dengan parallax berlapis
      page([
        text(cx(320), 44, 320, "Galeri Kenangan", { font: "script", size: 44, color: gold }, { anim: { in: "blur" }, fx: goldText }),
        asset("mega-mendung", 210, 110, 190, 95, gold, "#2c5a50", { opacity: 0.35, anim: { in: "right", scroll: "parallax", amount: 40 } }),
        photo("{galeri1}", 22, 128, 206, 300, "arch", 3, gold, { anim: { in: "wipe", dur: 1.4, scroll: "parallax", amount: 18 } }),
        photo("{galeri2}", 240, 150, 128, 168, "rounded", 3, gold, { anim: { in: "zoom", delay: 0.2, scroll: "parallax", amount: 34 } }),
        photo("{galeri3}", 240, 334, 128, 128, "circle", 3, gold, { anim: { in: "zoom", delay: 0.35 } }),
        photo("{galeri4}", 22, 448, 160, 214, "rounded", 3, gold, { anim: { in: "left", delay: 0.2, scroll: "parallax", amount: 24 } }),
        photo("{galeri5}", 196, 482, 172, 240, "arch", 3, gold, { anim: { in: "right", delay: 0.3, scroll: "parallax", amount: 12 } }),
        asset("mega-mendung", -20, 700, 190, 95, gold, "#2c5a50", { opacity: 0.35, flipX: true, anim: { in: "left", scroll: "parallax", amount: 40 } }),
      ], parang, "zoom"),

      // 6. RSVP
      page([
        text(cx(320), 50, 320, "Konfirmasi Kehadiran", { font: "display", size: 24, letterSpacing: 10, upper: true, color: gold }, { anim: { in: "letters" } }),
        text(cx(300), 104, 300, "Mohon kabari kami kehadiran Bapak/Ibu/Saudara/i.", { size: 14, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.3 } }),
        shape(16, 170, 358, 640, gold, { opacity: 0.5, anim: { in: "fade", dur: 1.5 } }),
        widget("rsvp", 28, 182, 334, 616, { anim: { in: "rise", delay: 0.4 } }),
      ], batik, "zoom"),

      // 7. Ucapan (widget paling bawah agar halaman bisa memanjang mengikuti jumlah ucapan)
      page([
        text(cx(320), 50, 320, "Doa & Ucapan", { font: "script", size: 46, color: gold }, { anim: { in: "blur" } }),
        widget("wishes", cx(350), 130, 350, 660, { anim: { in: "rise", delay: 0.3 } }),
      ], glow, "fade"),

      // 8. Penutup
      page([
        asset("kelopak-jatuh", 0, 0, 390, 390, "#e9c46a", gold, { opacity: 0.6, anim: { in: "fade", dur: 2, loop: "float", speed: 0.4 } }),
        asset("gunungan", cx(150), 120, 150, 210, gold, "#2c5a50", { anim: { in: "bloom", dur: 1.6, loop: "shimmer", speed: 0.6 } }),
        text(cx(330), 370, 330, "Matur Nuwun", { font: "script", size: 56, color: gold }, { anim: { in: "blur", delay: 0.4 }, fx: goldText }),
        text(cx(320), 460, 320, "Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.", { size: 14, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 0.7 } }),
        asset("pemisah-jawa", cx(240), 590, 240, 38, gold, leaf, { anim: { in: "wipe", delay: 1 } }),
        text(cx(330), 650, 330, "{pria} & {wanita}", { font: "display", size: 24, letterSpacing: 6, color: cream }, { anim: { in: "letters", delay: 1.1 } }),
        asset("tumpal", 0, 790, 390, 54, gold, leaf, { anim: { in: "rise", delay: 1.3 } }),
        widget("music", 330, 20, 44, 44, { anim: { in: "zoom", delay: 1 } }),
        text(cx(320), 860, 320, "Tanda Kasih", { font: "display", size: 20, letterSpacing: 14, upper: true, color: gold }, { anim: { in: "rise" } }),
        widget("gift", cx(340), 910, 340, 280, { anim: { in: "rise", delay: 0.3 } }),
      ], batik, "rise", 1220),
    ],
  }, keratonDress(gold, leaf, jasmine));
}

/** Enchanted Garden: taman malam editorial, kaya bunga, foto bertumpuk, dan hijau hutan. */
export function enchantedGarden(): Doc {
  const theme: Theme = {
    display: "Cormorant Garamond", body: "Mulish", script: "Pinyon Script",
    ink: "#f8f0df", muted: "#c9c4ad", accent: "#d5ae61", bg: "#173a31", surface: "#23493d", btn: "#d5ae61", onBtn: "#173a31",
  };
  const forest = "#173a31", night = "#0d2822", ivory = "#f8f0df", gold = "#d5ae61", rose = "#ca8693", sage = "#8da18a";
  const { text, asset, widget, shape, photo, page } = kit(theme, "#23493df2");
  const garden: Background = { kind: "pattern", color: forest, pattern: "bunga", patternColor: sage, scale: 0.65, opacity: 0.13 };
  const paper: Background = { kind: "gradient", color: "#36564b", color2: night, angle: 165 };
  const soft: Background = { kind: "gradient", color: "#f3e6d2", color2: "#d9b7ac", angle: 145 };
  const goldFx: Partial<Fx> = { gold: true };

  return dress({
    v: 1,
    theme,
    opening: { preset: "amplop", color: night, color2: gold, ink: ivory, asset: "karangan-bulat", title: "{pria} & {wanita}", button: "Buka Undangan", photo: true },
    pages: [
      // Cover: bingkai editorial dan bunga berlapis.
      page([
        asset("bingkai-ukir", 16, 22, 358, 800, gold, sage, { anim: { in: "fade", dur: 1.5 } }),
        asset("buket-sudut", -36, -24, 230, 230, rose, sage, { anim: { in: "bloom", dur: 1.3, loop: "sway", speed: 0.5 } }),
        asset("buket-sudut", 196, 624, 230, 230, rose, sage, { rot: 180, anim: { in: "bloom", dur: 1.3, delay: 0.2, loop: "sway", speed: 0.5 } }),
        asset("karangan-bulat", 92, 104, 206, 206, gold, sage, { opacity: 0.82, anim: { in: "bloom", dur: 1.4, delay: 0.25, loop: "float", speed: 0.5 } }),
        text(cx(320), 336, 320, "THE WEDDING OF", { size: 12, upper: true, letterSpacing: 26, color: theme.muted }, { anim: { in: "letters", delay: 0.3 } }),
        text(cx(350), 374, 350, "{pria}", { font: "script", size: 64, color: ivory }, { anim: { in: "blur", delay: 0.5 }, fx: goldFx }),
        text(cx(70), 456, 70, "&", { font: "display", size: 35, color: gold }, { anim: { in: "zoom", delay: 0.7 } }),
        text(cx(350), 490, 350, "{wanita}", { font: "script", size: 64, color: ivory }, { anim: { in: "blur", delay: 0.8 }, fx: goldFx }),
        asset("pemisah-sulur", cx(240), 600, 240, 44, gold, sage, { anim: { in: "wipe", delay: 1 } }),
        text(cx(300), 660, 300, "{hari}, {tanggal}", { font: "display", size: 19, letterSpacing: 5, color: ivory }, { anim: { in: "rise", delay: 1.1 } }),
        widget("guest", cx(280), 716, 280, 82, { anim: { in: "rise", delay: 1.3 } }),
      ], garden, "curtain"),

      page([
        asset("bunga-mendatar", cx(310), 38, 310, 90, rose, sage, { anim: { in: "bloom", loop: "sway", speed: .4 } }),
        text(36, 180, 318, "Assalamu’alaikum", { font: "script", size: 42, color: gold, lineHeight: 1.3 }, { anim: { in: "blur" } }),
        text(40, 295, 310, "Dengan memohon rahmat Allah SWT dan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari pernikahan kami.", { size: 15, lineHeight: 1.8, color: ivory }, { anim: { in: "rise", delay: .2 } }),
        asset("pemisah-sulur", cx(220), 590, 220, 40, gold, sage, { anim: { in: "wipe", delay: .3 } }),
      ], paper, "fade"),

      // Couple: split portrait with floating botanical layers.
      page([
        photo("{foto_pria}", 24, 74, 184, 304, "arch", 0, gold, { anim: { in: "wipe", scroll: "parallax", amount: 22 } }),
        asset("bingkai-lengkung", 8, 48, 216, 346, gold, sage, { anim: { in: "fade", delay: 0.2 } }),
        photo("{foto_wanita}", 182, 278, 184, 304, "arch", 0, gold, { anim: { in: "wipe", delay: 0.35, scroll: "parallax", amount: 30 } }),
        asset("bingkai-lengkung", 166, 252, 216, 346, gold, sage, { anim: { in: "fade", delay: 0.55 } }),
        asset("peony", -34, 518, 170, 154, rose, sage, { anim: { in: "left", loop: "sway", speed: 0.5 } }),
        asset("eukaliptus", 292, 30, 92, 188, gold, sage, { rot: 18, anim: { in: "right", loop: "sway", speed: 0.45 } }),
        text(cx(320), 626, 320, "Two souls, one garden", { font: "script", size: 44, color: gold }, { anim: { in: "blur", delay: 0.7 }, fx: goldFx }),
        text(cx(320), 686, 320, "{pria} & {wanita}", { font: "display", size: 27, color: ivory }, { anim: { in: "rise", delay: 0.9 } }),
        text(cx(300), 734, 300, "Putra dari {ortu_pria}\nPutri dari {ortu_wanita}", { size: 13, lineHeight: 1.65, color: theme.muted }, { anim: { in: "rise", delay: 1 } }),
      ], paper, "stack"),

      // Love story: teks sengaja dapat diedit penuh dari editor.
      page([
        asset("sulur-daun", -14, 26, 260, 100, gold, sage, { anim: { in: "left", loop: "sway", speed: 0.5 } }),
        asset("sulur-daun", 144, 698, 260, 100, gold, sage, { flipX: true, anim: { in: "right", loop: "sway", speed: 0.5 } }),
        text(cx(330), 80, 330, "Our Love Story", { font: "script", size: 50, color: gold }, { anim: { in: "blur" }, fx: goldFx }),
        text(46, 186, 90, "01", { font: "display", size: 36, color: gold }, { anim: { in: "zoom", delay: 0.2 } }),
        text(126, 184, 220, "Awal Bertemu\nTulis kisah pertama kalian di sini.", { size: 15, align: "left", lineHeight: 1.55, color: ivory }, { anim: { in: "rise", delay: 0.3 } }),
        asset("pemisah-daun", cx(190), 294, 190, 36, gold, sage, { anim: { in: "wipe", delay: 0.4 } }),
        text(46, 364, 90, "02", { font: "display", size: 36, color: gold }, { anim: { in: "zoom", delay: 0.5 } }),
        text(126, 362, 220, "Menjadi Kita\nTulis momen yang menguatkan cinta kalian.", { size: 15, align: "left", lineHeight: 1.55, color: ivory }, { anim: { in: "rise", delay: 0.6 } }),
        photo("{galeri1}", 56, 518, 124, 178, "rounded", 3, gold, { rot: -5, anim: { in: "left", delay: 0.7 } }),
        photo("{galeri2}", 204, 492, 132, 204, "rounded", 3, gold, { rot: 5, anim: { in: "right", delay: 0.8 } }),
        asset("kuncup", 292, 630, 74, 148, rose, sage, { anim: { in: "bloom", delay: 0.9 } }),
      ], garden, "rise"),

      // Details: penghitung, jadwal, dan peta tetap memakai data acara.
      page([
        asset("bunga-mendatar", cx(360), 20, 360, 104, rose, sage, { anim: { in: "drop", loop: "sway", speed: 0.4 } }),
        text(cx(330), 118, 330, "The Celebration", { font: "script", size: 48, color: gold }, { anim: { in: "blur" }, fx: goldFx }),
        widget("countdown", cx(340), 194, 340, 106, { anim: { in: "zoom", delay: 0.25 } }),
        widget("event", cx(340), 322, 340, 274, { anim: { in: "rise", delay: 0.45 } }),
        widget("map", cx(340), 618, 340, 188, { anim: { in: "zoom", delay: 0.65 } }),
      ], paper, "zoom"),

      // Gallery: kolase foto asimetris dan parallax.
      page([
        text(cx(340), 42, 340, "Garden Memories", { font: "script", size: 48, color: gold }, { anim: { in: "blur" }, fx: goldFx }),
        asset("pakis", -28, 108, 126, 272, gold, sage, { rot: -18, anim: { in: "left", scroll: "parallax", amount: 36 } }),
        photo("{galeri1}", 28, 138, 202, 278, "arch", 3, gold, { anim: { in: "wipe", scroll: "parallax", amount: 16 } }),
        photo("{galeri2}", 244, 158, 116, 150, "rounded", 3, gold, { rot: 4, anim: { in: "zoom", delay: 0.2, scroll: "parallax", amount: 28 } }),
        photo("{galeri3}", 244, 326, 116, 116, "circle", 3, gold, { anim: { in: "zoom", delay: 0.35 } }),
        photo("{galeri4}", 32, 450, 148, 206, "rounded", 3, gold, { rot: -4, anim: { in: "left", delay: 0.4 } }),
        photo("{galeri5}", 194, 490, 168, 242, "arch", 3, gold, { anim: { in: "right", delay: 0.5, scroll: "parallax", amount: 14 } }),
        asset("peony", 276, 686, 126, 116, rose, sage, { anim: { in: "bloom", loop: "float", speed: 0.5 } }),
      ], garden, "stack"),

      page([
        asset("karangan-setengah", cx(280), 24, 280, 150, rose, sage, { anim: { in: "drop", loop: "sway", speed: 0.45 } }),
        text(cx(340), 112, 340, "Will You Join Us?", { font: "script", size: 46, color: gold }, { anim: { in: "blur" }, fx: goldFx }),
        text(cx(300), 170, 300, "Mohon konfirmasi kehadiran Anda.", { size: 14, color: theme.muted }, { anim: { in: "rise", delay: 0.2 } }),
        shape(18, 228, 354, 568, gold, { opacity: 0.55, anim: { in: "fade", delay: 0.3 } }),
        widget("rsvp", 28, 242, 334, 540, { anim: { in: "rise", delay: 0.45 } }),
      ], paper, "curtain"),

      page([
        text(cx(340), 52, 340, "Wishes in Bloom", { font: "script", size: 48, color: gold }, { anim: { in: "blur" }, fx: goldFx }),
        asset("buket-sudut", -30, 668, 190, 190, rose, sage, { anim: { in: "bloom", loop: "sway", speed: 0.5 } }),
        widget("wishes", cx(350), 132, 350, 570, { anim: { in: "rise", delay: 0.25 } }),
        text(cx(300), 728, 300, "Doa dan ucapan Anda akan menjadi bunga di hari bahagia kami.", { size: 13, italic: true, lineHeight: 1.5, color: theme.muted }, { anim: { in: "fade", delay: 0.5 } }),
        widget("gift", cx(340), 796, 340, 280, { anim: { in: "rise", delay: 0.6 } }),
      ], garden, "fade", 1100),

      page([
        photo("{sampul}", cx(238), 62, 238, 330, "arch", 0, gold, { anim: { in: "wipe", scroll: "parallax", amount: 14 } }),
        asset("bingkai-lengkung-bunga", cx(306), 28, 306, 406, gold, sage, { anim: { in: "fade", delay: 0.2 } }),
        asset("kelopak-jatuh", 0, 0, 390, 390, rose, sage, { opacity: 0.65, anim: { in: "fade", loop: "float", speed: 0.5 } }),
        text(cx(330), 470, 330, "With Love & Gratitude", { font: "script", size: 48, color: gold }, { anim: { in: "blur", delay: 0.4 }, fx: goldFx }),
        text(cx(320), 540, 320, "Merupakan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberi doa restu.", { size: 14, lineHeight: 1.7, color: ivory }, { anim: { in: "rise", delay: 0.65 } }),
        asset("pemisah-sulur", cx(240), 654, 240, 42, gold, sage, { anim: { in: "wipe", delay: 0.85 } }),
        text(cx(330), 718, 330, "{pria} & {wanita}", { font: "display", size: 27, color: ivory }, { anim: { in: "letters", delay: 1 } }),
        widget("music", 326, 34, 42, 42, { anim: { in: "zoom", delay: 1.1 } }),
      ], paper, "rise"),
    ],
  }, (i) => [
    { id: "eukaliptus", x: i % 2 ? -24 : 308, y: 300, w: 106, c1: gold, c2: sage, rot: i % 2 ? -16 : 16, opacity: 0.32, anim: { loop: "sway", speed: 0.45 } },
  ]);
}

export const EXAMPLES: { id: string; name: string; note: string; build: () => Doc }[] = [
  { id: "priangan-senja", name: "Priangan Senja", note: "Anyaman Sunda membuka kebun teh; potret, gerbang, dan ornamen kayu bergerak berlapis saat digulir.", build: prianganSenja },
  { id: "enchanted-garden", name: "Enchanted Garden", note: "Romantis maksimalis: taman malam, bunga berlapis, kolase editorial, dan foto parallax.", build: enchantedGarden },
  { id: "keraton-emas", name: "Keraton Emas", note: "Jawa klasik, hijau tua & emas, pembuka gunungan. Lapisan visual bergerak saat digulir.", build: () => immersiveExample(keratonEmas(), "keraton-emas") },
  ...NUSANTARA.map((example) => ({ ...example, build: () => immersiveExample(example.build(), example.id) })),
  ...REFERENCE_EXAMPLES,
];
