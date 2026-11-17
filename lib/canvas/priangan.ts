// Priangan Senja: undangan Sunda dengan panggung kayu-anyaman, kebun teh, dan potret milik acara.
// Material foto latar adalah aset stok; nama, jadwal, lokasi, foto pasangan, RSVP, dan hadiah tetap dinamis.
import { DEFAULT_ANIM, DEFAULT_FX, newId, type Doc, type El, type Page, type Theme } from "./schema";
import { cx, kit } from "./kit";

const tea = "#29483b", dark = "#152d26", bamboo = "#b99160", ivory = "#f3e8d3";
const leaf = "#668366", muted = "#e7d9be";
const theme: Theme = {
  display: "Cormorant Garamond", body: "Mulish", script: "Pinyon Script",
  ink: ivory, muted, accent: bamboo, bg: tea, surface: "#355747", btn: bamboo, onBtn: dark,
};
const { text, asset, widget, photo, page } = kit(theme, "#355747ed");
const backdrop = (file: "teh-pangalengan" | "anyaman" | "bambu" | "kayu" | "rumah-sunda", overlay = .79) =>
  ({ kind: "image" as const, color: dark, image: `/studio/priangan/${file}.webp`, overlay, overlayColor: dark });

const ornament = (id: string, x: number, y: number, w: number, h: number, opacity = 1, scroll: "depth" | "parallax" | "unfold" = "depth", amount = 34, color = bamboo, color2 = leaf): El =>
  asset(id, x, y, w, h, color, color2, { opacity, anim: { in: "fade", dur: 1.2, scroll, amount, delay: 0.2 } });
const title = (label: string, y: number, color = ivory) =>
  text(26, y, 338, label, { font: "display", size: 38, color, lineHeight: 1.04 }, { anim: { in: "rise", dur: 1.1, delay: 0.2 } });
const label = (content: string, y: number, color = bamboo) =>
  text(28, y, 330, content, { size: 11, weight: 600, letterSpacing: 24, upper: true, color }, { anim: { in: "letters", dur: 1.1 } });
const dynamicPhoto = (src: string, x: number, y: number, w: number, h: number, mask: "arch" | "rounded" | "circle" = "rounded", amount = 38) =>
  photo(src, x, y, w, h, mask, 3, bamboo, { anim: { in: "wipe", dur: 1.2, scroll: "depth", amount }, fx: { shadow: 18, shadowColor: "#10251d88" } });

function translucentPanel(x: number, y: number, w: number, h: number, fill = "#152d26dd"): El {
  return { id: newId(), type: "shape", x, y, w, h, rot: 0, opacity: 1, locked: false,
    anim: { ...DEFAULT_ANIM }, fx: { ...DEFAULT_FX },
    props: { shape: "rect", fill, stroke: bamboo, strokeWidth: 1, radius: 10 } };
}

// Lisplang, tepi anyaman, dan dedaunan membentuk satu ruang bertekstur;
// dekor ditaruh di luar area interaktif agar formulir tetap nyaman dipakai.
function room(els: El[], file: "teh-pangalengan" | "anyaman" | "bambu" | "kayu" | "rumah-sunda",
  transition: Page["transition"], h = 840, overlay = .79): Page {
  return page([
    ornament("priangan-ukiran-serambi", 0, 0, 390, 70, .95, "parallax", 12),
    ornament("priangan-tekstur-kayu", 0, 72, 12, h - 130, .78, "parallax", 10),
    ornament("priangan-tekstur-kayu", 378, 72, 12, h - 130, .78, "parallax", 10),
    ornament("priangan-pita-anyam", 0, h - 60, 390, 58, .92, "parallax", 12),
    ...els,
  ], backdrop(file, overlay), transition, h);
}

export function prianganSenja(): Doc {
  return {
    v: 1, theme,
    opening: { preset: "anyaman", color: dark, color2: tea, ink: ivory, asset: "priangan-gerbang-anyam",
      title: "{pria} & {wanita}", button: "Buka Kisah Kami", photo: true },
    pages: [
      // Cover: pandangan jauh ke kebun teh, bingkai kayu menyambut, nama diberi bidang tenang.
      room([
        ornament("priangan-kebun-teh", 0, 0, 390, 220, 0.72, "parallax", 22),
        ornament("priangan-panel-anyam", -28, 240, 94, 300, .63, "depth", 24),
        ornament("priangan-panel-anyam", 325, 240, 94, 300, .63, "depth", 24),
        ornament("priangan-gerbang-anyam", 15, 34, 360, 476, 0.88, "unfold", 44),
        ornament("priangan-ranting-teh", -32, 128, 108, 188, 0.78, "depth", 58, leaf, bamboo),
        ornament("priangan-ranting-teh", 310, 168, 108, 188, 0.78, "depth", 58, leaf, bamboo),
        translucentPanel(32, 314, 326, 270),
        label("DARI TANAH PRIANGAN", 342),
        text(cx(334), 390, 334, "{pria}", { font: "script", size: 60, color: ivory }, { anim: { in: "blur", delay: 0.35 } }),
        text(cx(70), 463, 70, "&", { font: "display", size: 30, color: bamboo }, { anim: { in: "zoom", delay: 0.55 } }),
        text(cx(334), 505, 334, "{wanita}", { font: "script", size: 60, color: ivory }, { anim: { in: "blur", delay: 0.7 } }),
        ornament("priangan-balok-kayu", 0, 620, 390, 82, 0.78, "parallax", 20),
        text(30, 716, 330, "{hari}, {tanggal}", { font: "display", size: 23, color: ivory }, { anim: { in: "rise", delay: 0.9 } }),
        widget("guest", 40, 768, 310, 86, { anim: { in: "rise", delay: 1.1 } }),
      ], "teh-pangalengan", "curtain", 880, .62),

      // Potret sinematik: foto asli pasangan menjadi pusat, tekstur kayu sebagai tepi panggung.
      room([
        ornament("priangan-rumpun-bambu", 0, 0, 390, 220, 0.4, "parallax", 48),
        ornament("priangan-panel-anyam", -42, 260, 96, 350, .6, "depth", 25),
        ornament("priangan-panel-anyam", 336, 260, 96, 350, .6, "depth", 25),
        label("SATU CERITA", 76),
        dynamicPhoto("{sampul}", 40, 150, 310, 430, "arch", 52),
        ornament("priangan-gerbang-anyam", 18, 130, 354, 472, 0.88, "unfold", 38),
        ornament("priangan-ranting-teh", -26, 450, 125, 205, 0.88, "depth", 65, leaf, bamboo),
        ornament("priangan-ranting-teh", 302, 290, 125, 205, 0.84, "depth", 55, leaf, bamboo),
        text(22, 624, 346, "Bertemu di waktu yang tepat", { font: "display", size: 34, color: bamboo }, { anim: { in: "blur", delay: 0.45 } }),
        text(38, 723, 314, "Dua keluarga, satu perjalanan, dan doa yang mengiringi langkah kami.", { size: 14, color: muted, lineHeight: 1.65 }, { anim: { in: "rise", delay: 0.6 } }),
      ], "bambu", "zoom", 840, .83),

      // Dua potret asimetris: hierarki nama mengikuti diagonal foto.
      room([
        ornament("priangan-panel-anyam", 12, 110, 200, 290, .58, "parallax", 20),
        ornament("priangan-panel-anyam", 174, 483, 200, 290, .58, "parallax", 20),
        translucentPanel(210, 186, 174, 162, "#152d26e8"),
        translucentPanel(10, 578, 174, 162, "#152d26e8"),
        label("KEDUA MEMPELAI", 42),
        dynamicPhoto("{foto_pria}", 22, 106, 192, 260, "arch", 30),
        ornament("priangan-ranting-teh", 274, 92, 112, 180, 0.78, "depth", 55, leaf, bamboo),
        text(214, 204, 162, "{pria}", { font: "script", size: 35, color: ivory, align: "left" }, { anim: { in: "right", delay: 0.3 } }),
        text(214, 273, 160, "Putra dari\n{ortu_pria}", { size: 12, color: muted, lineHeight: 1.5, align: "left" }, { anim: { in: "fade", delay: 0.4 } }),
        ornament("priangan-balok-kayu", 0, 395, 390, 68, 0.72, "parallax", 16),
        dynamicPhoto("{foto_wanita}", 176, 485, 192, 260, "arch", 42),
        text(18, 590, 162, "{wanita}", { font: "script", size: 35, color: ivory, align: "right" }, { anim: { in: "left", delay: 0.6 } }),
        text(18, 658, 160, "Putri dari\n{ortu_wanita}", { size: 12, color: muted, lineHeight: 1.5, align: "right" }, { anim: { in: "fade", delay: 0.7 } }),
      ], "rumah-sunda", "stack", 840, .88),

      // Story vertikal; teks dapat diedit langsung, tidak menyamar sebagai data palsu.
      room([
        ornament("priangan-tekstur-anyaman", 255, 0, 150, 150, 0.34, "parallax", 20),
        translucentPanel(22, 202, 346, 396, "#142a24d9"),
        label("CERITA KAMI", 52),
        title("Dari sapa menjadi selamanya", 102),
        ornament("priangan-ranting-teh", 289, 270, 106, 165, 0.62, "depth", 46, leaf, bamboo),
        text(32, 236, 60, "I", { font: "display", size: 47, color: bamboo }, { anim: { in: "zoom" } }),
        text(102, 250, 255, "Pertemuan\nTulis di sini bagaimana kisah kalian bermula.", { size: 16, align: "left", color: ivory, lineHeight: 1.55 }, { anim: { in: "rise", delay: 0.25 } }),
        ornament("priangan-balok-kayu", 30, 382, 330, 44, 0.65, "parallax", 15),
        text(32, 464, 60, "II", { font: "display", size: 47, color: bamboo }, { anim: { in: "zoom", delay: 0.35 } }),
        text(102, 480, 255, "Memilih Bersama\nTulis momen saat kalian memutuskan untuk melangkah bersama.", { size: 16, align: "left", color: ivory, lineHeight: 1.55 }, { anim: { in: "rise", delay: 0.5 } }),
        dynamicPhoto("{galeri1}", 54, 640, 130, 180, "rounded", 26),
        dynamicPhoto("{galeri2}", 208, 605, 130, 185, "rounded", 42),
      ], "anyaman", "rise", 870, .78),

      room([
        ornament("priangan-kebun-teh", 0, 0, 390, 220, 0.42, "parallax", 20),
        ornament("priangan-panel-anyam", -66, 238, 124, 530, .53, "depth", 25),
        ornament("priangan-panel-anyam", 334, 238, 124, 530, .53, "depth", 25),
        label("HARI YANG DINANTI", 70),
        title("Waktu untuk merayakan", 120),
        widget("countdown", 24, 256, 342, 110, { anim: { in: "zoom", delay: 0.35 } }),
        ornament("priangan-balok-kayu", 0, 374, 390, 56, 0.74, "parallax", 18),
        widget("event", 24, 450, 342, 324, { anim: { in: "rise", delay: 0.55 } }),
      ], "teh-pangalengan", "stack", 840, .83),

      room([
        ornament("priangan-rumah-adat", 0, 0, 390, 220, .38, "parallax", 20),
        translucentPanel(20, 92, 350, 197, "#142a24dc"),
        label("DATANG & BERSAMA KAMI", 52),
        title("Tempat kita bertemu", 108),
        text(30, 198, 330, "{lokasi}\n{alamat}", { font: "display", size: 19, color: muted, lineHeight: 1.5 }, { anim: { in: "rise", delay: 0.2 } }),
        widget("map", 24, 322, 342, 350, { anim: { in: "zoom", delay: 0.4 }, fx: { shadow: 16, shadowColor: "#10251d77" } }),
        ornament("priangan-ranting-teh", 290, 680, 94, 150, 0.72, "depth", 45, leaf, bamboo),
      ], "kayu", "fade", 840, .81),

      // Kolase tak simetris, crop foto tetap milik data acara.
      room([
        ornament("priangan-panel-anyam", 10, 180, 370, 602, .44, "parallax", 16),
        label("JEJAK YANG TERSIMPAN", 45),
        title("Selembar kenangan", 95),
        dynamicPhoto("{galeri1}", 24, 185, 204, 266, "arch", 40),
        dynamicPhoto("{galeri2}", 240, 200, 126, 170, "rounded", 64),
        dynamicPhoto("{galeri3}", 240, 386, 126, 132, "circle", 44),
        dynamicPhoto("{galeri4}", 24, 478, 156, 220, "rounded", 54),
        dynamicPhoto("{galeri5}", 198, 548, 166, 224, "arch", 30),
        ornament("priangan-ranting-teh", -22, 695, 108, 172, 0.7, "depth", 58, leaf, bamboo),
      ], "bambu", "zoom", 870, .85),

      room([
        ornament("priangan-panel-anyam", 274, 8, 115, 150, 0.38, "parallax", 18),
        ornament("priangan-ranting-teh", -48, 175, 94, 175, .8, "depth", 28, leaf, bamboo),
        ornament("priangan-ranting-teh", 345, 618, 94, 175, .8, "depth", 28, leaf, bamboo),
        label("KEHADIRAN ANDA", 55),
        title("Sampai jumpa di sana", 105),
        text(30, 185, 330, "Mohon kabari kami agar tempat untuk Anda dapat disiapkan.", { size: 14, color: muted, lineHeight: 1.5 }, { anim: { in: "rise", delay: 0.25 } }),
        widget("rsvp", 22, 268, 346, 530, { anim: { in: "rise", delay: 0.45 } }),
      ], "anyaman", "rise", 850, .87),

      room([
        ornament("priangan-panel-anyam", 26, 206, 338, 550, .42, "parallax", 15),
        ornament("priangan-ranting-teh", 312, 70, 98, 170, .8, "depth", 34, leaf, bamboo),
        label("DOA YANG TUMBUH", 58),
        title("Pesan dari hati", 110),
        widget("wishes", 22, 226, 346, 590, { anim: { in: "rise", delay: 0.3 } }),
      ], "rumah-sunda", "fade", 850, .87),

      room([
        ornament("priangan-panel-anyam", 78, 28, 234, 296, 0.55, "unfold", 32),
        ornament("priangan-ranting-teh", -35, 246, 120, 195, .85, "depth", 35, leaf, bamboo),
        ornament("priangan-ranting-teh", 305, 280, 120, 195, .85, "depth", 35, leaf, bamboo),
        label("TANDA KASIH", 126),
        text(24, 182, 342, "Doa restu Anda adalah hadiah yang paling kami syukuri.", { font: "display", size: 25, color: ivory }, { anim: { in: "rise", delay: 0.2 } }),
        widget("gift", 24, 362, 342, 320, { anim: { in: "rise", delay: 0.4 } }),
      ], "anyaman", "curtain", 840, .83),

      room([
        ornament("priangan-kebun-teh", 0, 0, 390, 220, 0.55, "parallax", 28),
        ornament("priangan-panel-anyam", -20, 116, 114, 372, .52, "depth", 26),
        ornament("priangan-panel-anyam", 296, 116, 114, 372, .52, "depth", 26),
        dynamicPhoto("{sampul}", 86, 148, 218, 300, "arch", 34),
        ornament("priangan-gerbang-anyam", 66, 120, 258, 350, 0.84, "unfold", 36),
        label("HATUR NUHUN", 512),
        text(22, 565, 346, "Terima kasih telah menjadi bagian dari cerita kami. Semoga doa baik ini kembali kepada Anda.", { font: "display", size: 23, color: ivory, lineHeight: 1.4 }, { anim: { in: "rise", delay: 0.5 } }),
        ornament("priangan-balok-kayu", 0, 684, 390, 66, 0.76, "parallax", 15),
        text(20, 762, 350, "{pria} & {wanita}", { font: "script", size: 42, color: bamboo }, { anim: { in: "blur", delay: 0.7 } }),
        widget("music", 328, 32, 42, 42, { anim: { in: "zoom", delay: 0.8 } }),
      ], "teh-pangalengan", "stack", 840, .8),
    ],
  };
}
