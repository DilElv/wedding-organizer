// Empat template Nusantara tambahan. Masing-masing punya palet, huruf, tata letak, gerak, transisi,
// dan layar pembuka yang berbeda, supaya tiap tema terasa lahir dari budayanya sendiri.
//
// Aturan tata letak: widget yang tingginya mengikuti isi (RSVP, ucapan, amplop) selalu menjadi elemen
// paling bawah di halamannya, jadi saat isinya bertambah, halaman memanjang tanpa menimpa elemen lain.

import type { Background, Doc, El, Theme } from "./schema";
import { cx, kit } from "./kit";
import { baliDress, dress, megaDress, minangDress, zamrudDress } from "./dress";

const tint = (el: El, color: string, surface: string): El => (el.type === "widget" ? { ...el, props: { ...el.props, color, surface } } : el);

/** Minang: maroon dan emas, songket, rumah gadang. Simetris dan megah, berbingkai pita tumpal. */
export function minangSongket(): Doc {
  const theme: Theme = {
    display: "Cinzel Decorative", body: "Lato", script: "Great Vibes",
    ink: "#fbf3ea", muted: "#e6cfa9", accent: "#d4af5a", bg: "#5a1621", surface: "#6e1f2b", btn: "#d4af5a", onBtn: "#3d0f16",
  };
  const gold = "#d4af5a", maroon = "#5a1621", deep = "#3d0f16", cream = "#fbf3ea", red = "#8a2b2b";
  const { text, asset, widget, photo, page } = kit(theme, "#6e1f2be6");
  const songket: Background = { kind: "pattern", color: maroon, pattern: "songket", patternColor: gold, scale: 1, opacity: 0.22 };
  const velvet: Background = { kind: "gradient", color: "#6b1d28", color2: deep, angle: 180 };
  const goldFx = { gold: true };
  const bands = (delay = 0) => [
    asset("tumpal", 0, 0, 390, 54, gold, red, { rot: 180, anim: { in: "drop", delay } }),
    asset("tumpal", 0, 790, 390, 54, gold, red, { anim: { in: "rise", delay } }),
  ];

  return dress({
    v: 1, theme,
    opening: { preset: "tirai", color: "#6b1d28", color2: gold, ink: cream, asset: "rumah-gadang", title: "{pria} & {wanita}", button: "Buka Undangan", photo: false },
    pages: [
      page([
        ...bands(),
        asset("rumah-gadang", cx(300), 96, 300, 180, gold, red, { anim: { in: "flip", dur: 1.4 }, fx: { shadow: 14, shadowColor: "#00000080" } }),
        text(cx(320), 300, 320, "Baralek Gadang", { font: "display", size: 18, letterSpacing: 18, color: gold }, { anim: { in: "letters", delay: 0.5 }, fx: goldFx }),
        text(cx(340), 342, 340, "{pria}", { font: "script", size: 60, lineHeight: 1.05 }, { anim: { in: "drop", dur: 1.2, delay: 0.8 } }),
        asset("pemisah-wajik", cx(200), 420, 200, 27, gold, red, { anim: { in: "wipe", delay: 1 } }),
        text(cx(340), 452, 340, "{wanita}", { font: "script", size: 60, lineHeight: 1.05 }, { anim: { in: "rise", dur: 1.2, delay: 1.1 } }),
        text(cx(320), 548, 320, "{hari}, {tanggal}", { font: "display", size: 15, letterSpacing: 6, color: theme.muted }, { anim: { in: "fade", delay: 1.4 } }),
        widget("guest", cx(280), 610, 280, 110, { anim: { in: "zoom", delay: 1.6 } }),
      ], songket),

      page([
        photo("{sampul}", cx(310), 70, 310, 450, "rounded", 6, gold, { anim: { in: "flip", dur: 1.4, scroll: "parallax", amount: 14 } }),
        asset("kipas", -36, 460, 170, 105, gold, red, { rot: 20, anim: { in: "left", delay: 0.4, loop: "swing", speed: 0.4 } }),
        asset("kipas", 256, 460, 170, 105, gold, red, { rot: -20, flipX: true, anim: { in: "right", delay: 0.4, loop: "swing", speed: 0.45 } }),
        text(cx(320), 590, 320, "“Adat basandi syarak, syarak basandi Kitabullah.”", { font: "display", size: 18, lineHeight: 1.6, color: gold }, { anim: { in: "blur", delay: 0.6 } }),
        text(cx(310), 680, 310, "Adat bersendi syariat, syariat bersendi Kitab Allah. Dengan restu keluarga dan ninik mamak, kami melangsungkan pernikahan.", { size: 13, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 0.8 } }),
      ], velvet, "curtain"),

      // Mempelai berdampingan: dua foto oval sejajar, nama di bawah masing-masing.
      page([
        ...bands(),
        text(cx(320), 84, 320, "Mempelai", { font: "script", size: 46, color: gold }, { anim: { in: "blur" }, fx: goldFx }),
        photo("{foto_pria}", 22, 170, 160, 220, "oval", 4, gold, { anim: { in: "left", dur: 1.2 } }),
        photo("{foto_wanita}", 208, 170, 160, 220, "oval", 4, gold, { anim: { in: "right", dur: 1.2 } }),
        asset("cincin", cx(70), 258, 70, 49, gold, cream, { anim: { in: "zoom", delay: 0.6, loop: "pulse", speed: 0.7 } }),
        text(22, 410, 160, "{pria}", { font: "script", size: 32, lineHeight: 1.1 }, { anim: { in: "rise", delay: 0.4 } }),
        text(208, 410, 160, "{wanita}", { font: "script", size: 32, lineHeight: 1.1 }, { anim: { in: "rise", delay: 0.5 } }),
        text(22, 470, 160, "Putra dari\n{ortu_pria}", { size: 12, lineHeight: 1.6, color: theme.muted }, { anim: { in: "fade", delay: 0.6 } }),
        text(208, 470, 160, "Putri dari\n{ortu_wanita}", { size: 12, lineHeight: 1.6, color: theme.muted }, { anim: { in: "fade", delay: 0.7 } }),
        asset("songket", cx(150), 600, 150, 150, gold, red, { opacity: 0.6, anim: { in: "bloom", delay: 0.8, loop: "spin", speed: 0.25 } }),
      ], songket, "fade"),

      page([
        asset("siger", cx(220), 60, 220, 127, gold, red, { anim: { in: "drop", loop: "shimmer", speed: 0.5 } }),
        text(cx(330), 210, 330, "Hari yang Dinanti", { font: "script", size: 44, color: gold }, { anim: { in: "blur", delay: 0.2 } }),
        widget("countdown", cx(340), 290, 340, 110, { anim: { in: "flip", delay: 0.4 } }),
        widget("event", cx(340), 430, 340, 320, { anim: { in: "rise", delay: 0.6 } }),
      ], velvet, "stack"),

      page([
        ...bands(),
        text(cx(320), 80, 320, "Lokasi", { font: "display", size: 24, letterSpacing: 16, color: gold }, { anim: { in: "letters" }, fx: goldFx }),
        text(cx(320), 130, 320, "{lokasi}\n{alamat}", { size: 14, lineHeight: 1.6 }, { anim: { in: "rise", delay: 0.3 } }),
        widget("map", cx(340), 230, 340, 400, { anim: { in: "zoom", delay: 0.4 }, fx: { shadow: 18, shadowColor: "#00000080" } }),
        asset("payung", cx(80), 664, 80, 120, gold, red, { anim: { in: "rise", delay: 0.6, loop: "sway", speed: 0.5 } }),
      ], songket, "curtain"),

      // Galeri berpita: foto lebar, tiga kotak sejajar, foto lebar.
      page([
        text(cx(320), 48, 320, "Galeri", { font: "script", size: 48, color: gold }, { anim: { in: "blur" } }),
        photo("{galeri1}", 24, 130, 342, 210, "rounded", 3, gold, { anim: { in: "wipe", dur: 1.3 } }),
        photo("{galeri2}", 24, 356, 106, 106, "rounded", 3, gold, { anim: { in: "flip", delay: 0.2 } }),
        photo("{galeri3}", 142, 356, 106, 106, "rounded", 3, gold, { anim: { in: "flip", delay: 0.35 } }),
        photo("{galeri4}", 260, 356, 106, 106, "rounded", 3, gold, { anim: { in: "flip", delay: 0.5 } }),
        photo("{galeri5}", 24, 478, 342, 230, "rounded", 3, gold, { anim: { in: "wipe", dur: 1.3, delay: 0.3, scroll: "parallax", amount: 12 } }),
        ...bands(0.4),
      ], velvet, "zoom"),

      page([
        text(cx(320), 60, 320, "Konfirmasi Kehadiran", { font: "display", size: 18, letterSpacing: 8, color: gold }, { anim: { in: "letters" } }),
        text(cx(300), 104, 300, "Kehadiran Bapak/Ibu/Saudara/i adalah kehormatan bagi keluarga kami.", { size: 13, lineHeight: 1.6, color: theme.muted }, { anim: { in: "rise", delay: 0.2 } }),
        widget("rsvp", cx(346), 180, 346, 600, { anim: { in: "rise", delay: 0.4 } }),
      ], songket, "fade"),

      page([
        text(cx(320), 60, 320, "Doa & Ucapan", { font: "script", size: 46, color: gold }, { anim: { in: "blur" } }),
        widget("wishes", cx(346), 150, 346, 640, { anim: { in: "rise", delay: 0.3 } }),
      ], velvet, "rise"),

      page([
        asset("rumah-gadang", cx(220), 70, 220, 132, gold, red, { anim: { in: "drop", loop: "float", speed: 0.4 } }),
        text(cx(330), 230, 330, "Tarimo Kasih", { font: "script", size: 52, color: gold }, { anim: { in: "blur", delay: 0.3 }, fx: goldFx }),
        text(cx(310), 310, 310, "Doa restu Anda adalah hadiah terindah. Bila berkenan memberi tanda kasih:", { size: 13, lineHeight: 1.7, color: theme.muted }, { anim: { in: "rise", delay: 0.5 } }),
        widget("music", 324, 24, 48, 48, { anim: { in: "zoom", delay: 1 } }),
        widget("gift", cx(340), 400, 340, 300, { anim: { in: "rise", delay: 0.6 } }),
      ], songket, "stack"),
    ],
  }, minangDress(gold, red, cream));
}

/** Bali: pasir hangat, hijau tua dan kamboja. Asimetris, rata kiri, penjor menjulang di tepi. */
export function baliKamboja(): Doc {
  const theme: Theme = {
    display: "Marcellus", body: "Jost", script: "Allura",
    ink: "#2d3a32", muted: "#6c7468", accent: "#b8892f", bg: "#f6efe3", surface: "#fffaf1", btn: "#2d3a32", onBtn: "#f6efe3",
  };
  const gold = "#b8892f", green = "#2d3a32", leaf = "#5e7a55", frangi = "#fbf3e2", sand = "#f6efe3";
  const { text, asset, widget, photo, page } = kit(theme, "#fffaf1e6");
  const sandBg: Background = { kind: "gradient", color: "#f8f2e8", color2: "#efe2cc", angle: 170 };
  const leaves: Background = { kind: "pattern", color: sand, pattern: "daun", patternColor: leaf, scale: 1.2, opacity: 0.1 };
  const left = { align: "left" as const };
  const frangipani = (x: number, y: number, w: number, delay: number, rot = 0) =>
    asset("kamboja", x, y, w, w, frangi, gold, { rot, anim: { in: "bloom", delay, loop: "float", speed: 0.4 + (delay % 0.3) }, fx: { shadow: 8, shadowColor: "#2d3a3230" } });

  return dress({
    v: 1, theme,
    opening: { preset: "bunga", color: "#e2b04a", color2: leaf, ink: green, asset: "candi-bentar", title: "{pria} & {wanita}", button: "Buka Undangan", photo: true },
    pages: [
      page([
        asset("penjor", 236, 30, 170, 302, gold, leaf, { anim: { in: "drop", dur: 1.6, loop: "sway", speed: 0.35 } }),
        text(28, 120, 240, "Om Swastyastu", { size: 13, letterSpacing: 24, upper: true, color: gold, ...left }, { anim: { in: "left", delay: 0.3 } }),
        text(24, 168, 300, "{pria}", { font: "script", size: 62, lineHeight: 1, ...left }, { anim: { in: "left", dur: 1.2, delay: 0.5 } }),
        text(28, 240, 100, "dan", { font: "display", size: 18, color: gold, ...left }, { anim: { in: "fade", delay: 0.7 } }),
        text(24, 270, 300, "{wanita}", { font: "script", size: 62, lineHeight: 1, ...left }, { anim: { in: "left", dur: 1.2, delay: 0.8 } }),
        text(28, 370, 260, "{hari}\n{tanggal}", { font: "display", size: 17, lineHeight: 1.5, color: theme.muted, ...left }, { anim: { in: "rise", delay: 1 } }),
        asset("candi-bentar", cx(330), 548, 330, 286, gold, leaf, { opacity: 0.85, anim: { in: "rise", dur: 1.4, delay: 0.6 } }),
        frangipani(-30, 700, 140, 1, 20), frangipani(80, 760, 96, 1.2, -30), frangipani(300, 720, 110, 1.3, 50),
        widget("guest", 28, 430, 220, 100, { anim: { in: "fade", delay: 1.2 } }),
      ], sandBg),

      // Foto lengkung di kiri, doa di bawah: komposisi miring khas pura.
      page([
        photo("{sampul}", 24, 80, 236, 370, "arch", 5, "#ffffff", { anim: { in: "wipe", dur: 1.4, scroll: "parallax", amount: 18 } }),
        asset("janur", 262, 60, 120, 180, gold, leaf, { anim: { in: "right", delay: 0.4, loop: "swing", speed: 0.5 } }),
        frangipani(232, 390, 110, 0.6, 15),
        text(28, 500, 330, "Atas asung kertha wara nugraha Ida Sang Hyang Widhi Wasa, kami mengundang Bapak/Ibu/Saudara/i pada upacara pawiwahan kami.", { font: "display", size: 17, lineHeight: 1.6, ...left }, { anim: { in: "rise", delay: 0.5 } }),
        asset("pemisah-daun", 28, 680, 200, 33, gold, leaf, { anim: { in: "wipe", delay: 0.8 } }),
      ], leaves, "fade"),

      // Mempelai diagonal: pria kiri atas, wanita kanan bawah.
      page([
        photo("{foto_pria}", 28, 70, 180, 180, "circle", 5, "#ffffff", { anim: { in: "zoom", dur: 1.2 } }),
        text(28, 270, 300, "{pria}", { font: "script", size: 44, ...left }, { anim: { in: "left", delay: 0.3 } }),
        text(28, 330, 250, "Putra dari {ortu_pria}", { size: 13, lineHeight: 1.6, color: theme.muted, ...left }, { anim: { in: "fade", delay: 0.4 } }),
        asset("janur", 280, 230, 90, 135, gold, leaf, { anim: { in: "drop", delay: 0.5, loop: "swing", speed: 0.5 } }),
        photo("{foto_wanita}", 182, 420, 180, 180, "circle", 5, "#ffffff", { anim: { in: "zoom", dur: 1.2, delay: 0.4 } }),
        text(62, 620, 300, "{wanita}", { font: "script", size: 44, align: "right" }, { anim: { in: "right", delay: 0.6 } }),
        text(112, 680, 250, "Putri dari {ortu_wanita}", { size: 13, lineHeight: 1.6, color: theme.muted, align: "right" }, { anim: { in: "fade", delay: 0.7 } }),
        frangipani(-26, 470, 120, 0.8, -10),
      ], sandBg, "rise"),

      page([
        text(28, 70, 330, "Waktu & Tempat", { font: "display", size: 30, ...left }, { anim: { in: "left" } }),
        asset("pemisah-daun", 28, 120, 180, 30, gold, leaf, { anim: { in: "wipe", delay: 0.2 } }),
        widget("countdown", cx(340), 180, 340, 110, { anim: { in: "rise", delay: 0.3 } }),
        widget("event", cx(340), 320, 340, 330, { anim: { in: "rise", delay: 0.5 } }),
        asset("penjor", -40, 640, 120, 213, gold, leaf, { opacity: 0.8, anim: { in: "rise", delay: 0.6, loop: "sway", speed: 0.4 } }),
        frangipani(300, 720, 100, 0.8, 30),
      ], leaves, "rise"),

      page([
        widget("map", 0, 0, 390, 470, { anim: { in: "fade", dur: 1.4 } }),
        text(28, 500, 330, "{lokasi}", { font: "display", size: 26, ...left }, { anim: { in: "left", delay: 0.3 } }),
        text(28, 548, 320, "{alamat}", { size: 14, lineHeight: 1.6, color: theme.muted, ...left }, { anim: { in: "left", delay: 0.4 } }),
        frangipani(260, 680, 120, 0.6, 10),
      ], sandBg, "zoom"),

      // Galeri dua kolom tak sama tinggi.
      page([
        text(28, 50, 330, "Kisah Kami", { font: "script", size: 50, ...left }, { anim: { in: "left" } }),
        photo("{galeri1}", 24, 130, 166, 250, "rounded", 0, "#ffffff", { anim: { in: "rise", dur: 1.2, scroll: "parallax", amount: 22 } }),
        photo("{galeri2}", 200, 160, 166, 180, "rounded", 0, "#ffffff", { anim: { in: "rise", dur: 1.2, delay: 0.2, scroll: "parallax", amount: 40 } }),
        photo("{galeri3}", 24, 396, 166, 180, "rounded", 0, "#ffffff", { anim: { in: "rise", dur: 1.2, delay: 0.3, scroll: "parallax", amount: 22 } }),
        photo("{galeri4}", 200, 356, 166, 250, "rounded", 0, "#ffffff", { anim: { in: "rise", dur: 1.2, delay: 0.4, scroll: "parallax", amount: 40 } }),
        photo("{galeri5}", 24, 592, 342, 190, "rounded", 0, "#ffffff", { anim: { in: "wipe", dur: 1.3, delay: 0.5 } }),
      ], leaves, "fade"),

      page([
        text(28, 60, 330, "Konfirmasi Kehadiran", { font: "display", size: 28, ...left }, { anim: { in: "left" } }),
        text(28, 140, 320, "Mohon kabari kami sebelum hari bahagia.", { size: 14, color: theme.muted, ...left }, { anim: { in: "fade", delay: 0.2 } }),
        widget("rsvp", cx(346), 190, 346, 600, { anim: { in: "rise", delay: 0.3 } }),
      ], sandBg, "rise"),

      page([
        text(28, 60, 330, "Pesan & Doa", { font: "display", size: 28, ...left }, { anim: { in: "left" } }),
        widget("wishes", cx(346), 130, 346, 660, { anim: { in: "rise", delay: 0.3 } }),
      ], leaves, "fade"),

      page([
        frangipani(cx(150), 60, 150, 0.2),
        text(cx(330), 240, 330, "Om Shanti Shanti Shanti Om", { font: "display", size: 20, letterSpacing: 4 }, { anim: { in: "letters", delay: 0.4 } }),
        text(cx(310), 300, 310, "Terima kasih atas doa dan restu. Tanda kasih dapat dikirim melalui:", { size: 13, lineHeight: 1.7, color: theme.muted }, { anim: { in: "fade", delay: 0.6 } }),
        widget("music", 324, 24, 48, 48, { anim: { in: "zoom", delay: 1 } }),
        widget("gift", cx(340), 380, 340, 300, { anim: { in: "rise", delay: 0.7 } }),
      ], sandBg, "zoom"),
    ],
  }, baliDress(gold, leaf, frangi));
}

/** Cirebon: biru indigo dan putih, mega mendung. Editorial modern, huruf besar, halaman bergantian gelap-terang. */
export function megaMendung(): Doc {
  const theme: Theme = {
    display: "Bodoni Moda", body: "Manrope", script: "Italianno",
    ink: "#12294a", muted: "#5b6b82", accent: "#3f78b8", bg: "#f4f6f9", surface: "#ffffff", btn: "#12294a", onBtn: "#f4f6f9",
  };
  const indigo = "#12294a", sky = "#3f78b8", mist = "#9fbbe0", paper = "#f4f6f9", white = "#ffffff";
  const { text, asset, widget, photo, shape, page } = kit(theme, "#ffffffee");
  const night: Background = { kind: "gradient", color: "#163563", color2: "#0c1d36", angle: 180 };
  const nightCloud: Background = { kind: "pattern", color: "#10284a", pattern: "mega-mendung", patternColor: mist, scale: 1.4, opacity: 0.12 };
  const light: Background = { kind: "color", color: paper };
  const left = { align: "left" as const };
  const dark = (el: El) => tint(el, white, "#ffffff14");
  const cloud = (x: number, y: number, w: number, amount: number, delay = 0, flip = false) =>
    asset("mega-mendung", x, y, w, w / 2, sky, mist, { flipX: flip, opacity: 0.85, anim: { in: flip ? "right" : "left", dur: 1.6, delay, loop: "float", speed: 0.3, scroll: "parallax", amount } });

  return dress({
    v: 1, theme,
    opening: { preset: "amplop", color: indigo, color2: sky, ink: indigo, asset: "mega-mendung", title: "{pria} & {wanita}", button: "Buka Undangan", photo: false },
    pages: [
      page([
        cloud(-70, 40, 260, 50), cloud(210, 150, 240, 30, 0.2, true), cloud(-40, 640, 300, 70, 0.4), cloud(220, 740, 220, 40, 0.5, true),
        text(28, 250, 330, "Pernikahan", { size: 12, letterSpacing: 40, upper: true, color: mist, ...left }, { anim: { in: "fade", delay: 0.4 } }),
        text(24, 286, 340, "{pria}", { font: "display", size: 50, lineHeight: 1, color: white, ...left }, { anim: { in: "letters", delay: 0.6 } }),
        text(28, 352, 100, "&", { font: "script", size: 56, lineHeight: 0.8, color: mist, ...left }, { anim: { in: "zoom", delay: 1 } }),
        text(24, 404, 340, "{wanita}", { font: "display", size: 50, lineHeight: 1, color: white, ...left }, { anim: { in: "letters", delay: 1.1 } }),
        shape(28, 490, 120, 1, mist, { anim: { in: "wipe", delay: 1.4 } }),
        text(28, 506, 300, "{hari}, {tanggal}", { size: 14, letterSpacing: 4, color: mist, ...left }, { anim: { in: "fade", delay: 1.5 } }),
        dark(widget("guest", 28, 560, 260, 100, { anim: { in: "rise", delay: 1.7 } })),
      ], nightCloud),

      // Foto penuh selebar halaman, teks di bawahnya seperti majalah.
      page([
        photo("{sampul}", 0, 0, 390, 540, "none", 0, white, { anim: { in: "blur", dur: 1.6, scroll: "parallax", amount: 26 }, fx: { shadow: 0 } }),
        text(28, 580, 330, "Seperti awan mega mendung yang meneduhkan, semoga rumah tangga kami membawa kesejukan bagi semua.", { font: "display", size: 20, lineHeight: 1.45, italic: true, ...left }, { anim: { in: "rise", delay: 0.3 } }),
        asset("pemisah-ikal", 28, 740, 160, 21, sky, mist, { anim: { in: "wipe", delay: 0.6 } }),
      ], light, "stack"),

      // Mempelai: dua foto bertumpuk menyilang dengan nama di sisi yang kosong.
      page([
        photo("{foto_pria}", 24, 70, 200, 260, "rounded", 0, white, { anim: { in: "left", dur: 1.2 } }),
        text(236, 200, 140, "{pria}", { font: "display", size: 26, lineHeight: 1.1, ...left }, { anim: { in: "right", delay: 0.3 } }),
        text(236, 280, 140, "Putra dari {ortu_pria}", { size: 12, lineHeight: 1.6, color: theme.muted, ...left }, { anim: { in: "fade", delay: 0.4 } }),
        cloud(150, 360, 180, 30, 0.3),
        photo("{foto_wanita}", 166, 440, 200, 260, "rounded", 0, white, { anim: { in: "right", dur: 1.2, delay: 0.3 } }),
        text(14, 570, 140, "{wanita}", { font: "display", size: 26, lineHeight: 1.1, align: "right" }, { anim: { in: "left", delay: 0.5 } }),
        text(14, 650, 140, "Putri dari {ortu_wanita}", { size: 12, lineHeight: 1.6, color: theme.muted, align: "right" }, { anim: { in: "fade", delay: 0.6 } }),
      ], light, "fade"),

      page([
        cloud(-60, 30, 230, 40), cloud(230, 60, 200, 20, 0.2, true),
        text(28, 170, 330, "Menghitung hari", { font: "display", size: 34, color: white, ...left }, { anim: { in: "letters" } }),
        dark(widget("countdown", cx(340), 240, 340, 110, { anim: { in: "rise", delay: 0.3 } })),
        dark(widget("event", cx(340), 380, 340, 330, { anim: { in: "rise", delay: 0.5 } })),
      ], night, "stack"),

      page([
        text(28, 60, 330, "Lokasi", { font: "display", size: 34, ...left }, { anim: { in: "letters" } }),
        text(28, 116, 330, "{lokasi}\n{alamat}", { size: 13, lineHeight: 1.6, color: theme.muted, ...left }, { anim: { in: "fade", delay: 0.2 } }),
        widget("map", 24, 190, 342, 420, { anim: { in: "wipe", dur: 1.3, delay: 0.3 } }),
        cloud(140, 650, 250, 30, 0.4, true),
      ], light, "stack"),

      // Galeri kisi rapi 2 x 3, khas tata letak editorial.
      page([
        text(28, 50, 330, "Galeri", { font: "display", size: 34, ...left }, { anim: { in: "letters" } }),
        ...[0, 1, 2, 3, 4, 5].map((i) => photo(`{galeri${i + 1}}`, 24 + (i % 2) * 176, 120 + Math.floor(i / 2) * 226, 166, 214, "none", 0, white, { anim: { in: "zoom", delay: 0.12 * i }, fx: { shadow: 0 } })),
      ], light, "fade"),

      page([
        text(28, 60, 330, "Konfirmasi", { font: "display", size: 34, color: white, ...left }, { anim: { in: "letters" } }),
        text(28, 116, 330, "Mohon isi sebelum hari acara.", { size: 13, color: mist, ...left }, { anim: { in: "fade", delay: 0.2 } }),
        dark(widget("rsvp", cx(346), 170, 346, 600, { anim: { in: "rise", delay: 0.3 } })),
      ], night, "stack"),

      page([
        text(28, 60, 330, "Ucapan", { font: "display", size: 34, ...left }, { anim: { in: "letters" } }),
        widget("wishes", cx(346), 130, 346, 660, { anim: { in: "rise", delay: 0.3 } }),
      ], light, "stack"),

      page([
        cloud(-50, 40, 260, 40), cloud(200, 120, 220, 20, 0.2, true),
        text(28, 260, 330, "Terima kasih", { font: "script", size: 64, color: white, ...left }, { anim: { in: "blur" } }),
        text(28, 340, 330, "{pria} & {wanita}", { font: "display", size: 20, color: mist, ...left }, { anim: { in: "letters", delay: 0.3 } }),
        dark(widget("music", 324, 24, 48, 48, { anim: { in: "zoom", delay: 1 } })),
        dark(widget("gift", cx(340), 420, 340, 300, { anim: { in: "rise", delay: 0.5 } })),
      ], nightCloud, "stack"),
    ],
  }, megaDress(sky, mist, indigo));
}

/** Islami: zamrud dan emas, lentera bergantung, jendela lengkung sebagai bingkai foto. */
export function zamrudLentera(): Doc {
  const theme: Theme = {
    display: "Gilda Display", body: "Plus Jakarta Sans", script: "Alex Brush",
    ink: "#f3ead2", muted: "#cbbf9f", accent: "#d6b25e", bg: "#0f3d33", surface: "#164c40", btn: "#d6b25e", onBtn: "#0f3d33",
  };
  const gold = "#d6b25e", emerald = "#0f3d33", deep = "#0a2a23", cream = "#f3ead2";
  const { text, asset, widget, photo, page } = kit(theme, "#164c40e6");
  const stars: Background = { kind: "pattern", color: emerald, pattern: "bintang-islami", patternColor: gold, scale: 1, opacity: 0.12 };
  const dusk: Background = { kind: "gradient", color: "#145244", color2: deep, angle: 180 };
  const lantern = (x: number, h: number, delay: number, speed: number) =>
    asset("lentera", x, -10, h * 0.46, h, gold, "#ffcf6e", { anim: { in: "drop", dur: 1.4, delay, loop: "swing", speed }, fx: { shadow: 16, shadowColor: "#ffcf6e55" } });
  const arch = (src: string, x: number, y: number, w: number, delay: number) => [
    photo(src, x + w * 0.09, y + w * 0.13, w * 0.82, w * 1.3, "arch", 0, gold, { anim: { in: "wipe", dur: 1.3, delay } }),
    asset("jendela-islami", x, y, w, w * 1.444, gold, emerald, { anim: { in: "fade", dur: 1.2, delay: delay + 0.2 } }),
  ];

  return dress({
    v: 1, theme,
    opening: { preset: "kelopak", color: emerald, color2: gold, ink: cream, asset: "bulan-bintang", title: "{pria} & {wanita}", button: "Buka Undangan", photo: true },
    pages: [
      page([
        lantern(40, 170, 0.2, 0.5), lantern(cx(70), 210, 0, 0.4), lantern(280, 150, 0.4, 0.6),
        asset("roset-12", cx(300), 250, 300, 300, gold, "#1d5a4c", { opacity: 0.25, anim: { in: "fade", dur: 2, loop: "spin", speed: 0.3, scroll: "rotate", amount: 30 } }),
        text(cx(320), 290, 320, "Bismillahirrahmanirrahim", { font: "display", size: 15, letterSpacing: 4, color: theme.muted }, { anim: { in: "fade", delay: 0.6 } }),
        text(cx(320), 330, 320, "Walimatul 'Ursy", { size: 12, letterSpacing: 30, upper: true, color: gold }, { anim: { in: "letters", delay: 0.8 } }),
        text(cx(340), 372, 340, "{pria}", { font: "script", size: 58, lineHeight: 1.05 }, { anim: { in: "blur", delay: 1 }, fx: { gold: true } }),
        text(cx(340), 448, 340, "{wanita}", { font: "script", size: 58, lineHeight: 1.05 }, { anim: { in: "blur", delay: 1.2 }, fx: { gold: true } }),
        text(cx(320), 540, 320, "{hari}, {tanggal}", { font: "display", size: 16, letterSpacing: 4, color: theme.muted }, { anim: { in: "rise", delay: 1.4 } }),
        asset("kubah-masjid", cx(390), 690, 390, 244, gold, "#1d5a4c", { opacity: 0.55, anim: { in: "rise", dur: 1.6, delay: 0.5 } }),
        widget("guest", cx(280), 590, 280, 100, { anim: { in: "zoom", delay: 1.6 } }),
      ], stars),

      page([
        ...arch("{sampul}", cx(250), 70, 250, 0),
        asset("bulan-bintang", 290, 60, 70, 70, gold, gold, { anim: { in: "zoom", delay: 0.5, loop: "twinkle", speed: 0.4 } }),
        text(cx(330), 460, 330, "“Dan segala sesuatu Kami ciptakan berpasang-pasangan, agar kamu mengingat kebesaran Allah.”", { font: "display", size: 18, lineHeight: 1.6, italic: true }, { anim: { in: "fade", dur: 1.4, delay: 0.5 } }),
        text(cx(300), 580, 300, "QS. Adz-Dzariyat : 49", { size: 12, letterSpacing: 20, upper: true, color: gold }, { anim: { in: "rise", delay: 0.8 } }),
        asset("pemisah-bintang", cx(240), 640, 240, 32, gold, gold, { anim: { in: "wipe", delay: 1 } }),
      ], dusk, "zoom"),

      // Mempelai dalam dua jendela lengkung berdampingan.
      page([
        text(cx(320), 50, 320, "Kedua Mempelai", { font: "display", size: 26, color: gold }, { anim: { in: "letters" } }),
        ...arch("{foto_pria}", 20, 120, 166, 0.2),
        ...arch("{foto_wanita}", 204, 120, 166, 0.4),
        text(20, 380, 166, "{pria}", { font: "script", size: 32 }, { anim: { in: "rise", delay: 0.5 } }),
        text(204, 380, 166, "{wanita}", { font: "script", size: 32 }, { anim: { in: "rise", delay: 0.6 } }),
        text(20, 436, 166, "Putra dari\n{ortu_pria}", { size: 12, lineHeight: 1.6, color: theme.muted }, { anim: { in: "fade", delay: 0.7 } }),
        text(204, 436, 166, "Putri dari\n{ortu_wanita}", { size: 12, lineHeight: 1.6, color: theme.muted }, { anim: { in: "fade", delay: 0.8 } }),
        asset("roset-8", cx(120), 560, 120, 120, gold, "#1d5a4c", { anim: { in: "bloom", delay: 0.9, loop: "spin", speed: 0.3 } }),
        text(cx(320), 700, 320, "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair.", { font: "display", size: 15, lineHeight: 1.6, italic: true, color: theme.muted }, { anim: { in: "fade", delay: 1 } }),
      ], stars, "fade"),

      page([
        lantern(cx(60), 140, 0, 0.5),
        text(cx(320), 170, 320, "Insya Allah akan dilaksanakan pada", { size: 14, color: theme.muted }, { anim: { in: "fade" } }),
        widget("countdown", cx(340), 220, 340, 110, { anim: { in: "zoom", delay: 0.3 } }),
        widget("event", cx(340), 360, 340, 330, { anim: { in: "rise", delay: 0.5 } }),
      ], dusk, "curtain"),

      page([
        text(cx(320), 60, 320, "Lokasi", { font: "display", size: 28, color: gold }, { anim: { in: "letters" } }),
        text(cx(320), 110, 320, "{lokasi}\n{alamat}", { size: 14, lineHeight: 1.6 }, { anim: { in: "rise", delay: 0.2 } }),
        widget("map", cx(340), 210, 340, 380, { anim: { in: "zoom", delay: 0.3 }, fx: { shadow: 20, shadowColor: "#00000088" } }),
        asset("kubah-masjid", cx(300), 640, 300, 188, gold, "#1d5a4c", { opacity: 0.4, anim: { in: "rise", delay: 0.5 } }),
      ], stars, "zoom"),

      // Galeri: tiga jendela berjajar lalu dua foto lebar.
      page([
        text(cx(320), 50, 320, "Galeri", { font: "script", size: 50, color: gold }, { anim: { in: "blur" } }),
        ...arch("{galeri1}", 14, 140, 116, 0), ...arch("{galeri2}", 137, 140, 116, 0.15), ...arch("{galeri3}", 260, 140, 116, 0.3),
        photo("{galeri4}", 24, 340, 342, 200, "rounded", 2, gold, { anim: { in: "rise", delay: 0.3, scroll: "parallax", amount: 14 } }),
        photo("{galeri5}", 24, 556, 342, 200, "rounded", 2, gold, { anim: { in: "rise", delay: 0.4, scroll: "parallax", amount: 24 } }),
      ], dusk, "fade"),

      page([
        text(cx(320), 60, 320, "Konfirmasi Kehadiran", { font: "display", size: 24, color: gold }, { anim: { in: "letters" } }),
        widget("rsvp", cx(346), 140, 346, 640, { anim: { in: "rise", delay: 0.3 } }),
      ], stars, "curtain"),

      page([
        text(cx(320), 60, 320, "Doa untuk Kami", { font: "script", size: 46, color: gold }, { anim: { in: "blur" } }),
        widget("wishes", cx(346), 150, 346, 640, { anim: { in: "rise", delay: 0.3 } }),
      ], dusk, "zoom"),

      page([
        lantern(40, 150, 0.2, 0.5), lantern(280, 170, 0, 0.45),
        asset("bulan-bintang", cx(110), 150, 110, 110, gold, gold, { anim: { in: "bloom", loop: "shimmer", speed: 0.5 } }),
        text(cx(330), 290, 330, "Jazakumullahu khairan", { font: "script", size: 42, color: gold }, { anim: { in: "blur", delay: 0.3 }, fx: { gold: true } }),
        text(cx(310), 370, 310, "Terima kasih atas doa dan kehadiran Anda. Tanda kasih dapat dikirim melalui:", { size: 13, lineHeight: 1.7, color: theme.muted }, { anim: { in: "fade", delay: 0.5 } }),
        widget("music", 324, 24, 48, 48, { anim: { in: "zoom", delay: 1 } }),
        widget("gift", cx(340), 450, 340, 300, { anim: { in: "rise", delay: 0.6 } }),
      ], stars, "fade"),
    ],
  }, zamrudDress(gold, emerald));
}

export const NUSANTARA: { id: string; name: string; note: string; build: () => Doc }[] = [
  { id: "minang-songket", name: "Songket Minang", note: "Maroon & emas, rumah gadang dan pita tumpal, pembuka tirai. Simetris dan megah.", build: minangSongket },
  { id: "bali-kamboja", name: "Kamboja Bali", note: "Pasir hangat & hijau, penjor dan kamboja, pembuka bunga. Rata kiri, asimetris.", build: baliKamboja },
  { id: "mega-mendung", name: "Mega Mendung", note: "Indigo Cirebon, awan bergerak saat digulir, halaman bertumpuk seperti kartu. Editorial modern.", build: megaMendung },
  { id: "zamrud-lentera", name: "Zamrud Lentera", note: "Islami zamrud & emas, lentera berayun, foto dalam jendela lengkung, pembuka kelopak.", build: zamrudLentera },
];
