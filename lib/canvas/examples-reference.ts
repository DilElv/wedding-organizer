// Tiga desain Studio berdasarkan gambar renda, taman berhijab, dan doodle.
// Seluruh isi berupa elemen native, sehingga editor, sanitasi, simpan, dan publikasi tetap memakai alur Studio.
import { kit, type Extra } from "./kit";
import { type Background, type Doc, type El, type Page, type Theme } from "./schema";

type Style = "lace" | "garden" | "doodle";

const THEMES: Record<Style, Theme> = {
  lace: { display: "Cormorant Garamond", body: "Mulish", script: "Pinyon Script", ink: "#646e42", muted: "#77775d", accent: "#7c241f", bg: "#850e0b", surface: "#faf8ed", btn: "#7c241f", onBtn: "#faf8ed" },
  garden: { display: "Gilda Display", body: "Mulish", script: "Great Vibes", ink: "#6e493b", muted: "#74745c", accent: "#8a593f", bg: "#e7ecdc", surface: "#fffff5", btn: "#6e493b", onBtn: "#fffdf4" },
  doodle: { display: "DM Serif Display", body: "Jost", script: "Dancing Script", ink: "#ba4e45", muted: "#68645f", accent: "#ba4e45", bg: "#f5f3ef", surface: "#fffdf8", btn: "#ba4e45", onBtn: "#fffdf8" },
};

function collection(style: Style): Doc {
  const theme = { ...THEMES[style] };
  const k = kit(theme, style === "lace" ? "#eeebdc" : "#fffdf5ed");
  const { asset, text, page, photo, widget, shape } = k;
  const ink = theme.ink, gold = style === "doodle" ? ink : "#ad925a";
  const flower = style === "lace" ? "#f4f2df" : "#edc6b9", leaf = "#7c8c5e";
  const contentX = style === "lace" ? 57 : 32, contentW = 390 - contentX * 2;
  const deco = (id: string, x: number, y: number, w: number, h: number, c1 = gold, c2 = leaf, extra: Extra = {}) =>
    asset(id, x, y, w, h, c1, c2, { anim: { in: "fade", dur: 1.3, scroll: "parallax", amount: 14 }, ...extra });
  const heading = (s: string, y: number, size = 35) => text(contentX, y, contentW, s, { font: style === "doodle" ? "script" : "display", size, lineHeight: 1.15 }, { anim: { in: "rise", dur: 1.2, delay: .15 } });
  const label = (s: string, y: number) => text(contentX, y, contentW, s, { size: 10, letterSpacing: 20, upper: true, color: theme.muted }, { anim: { in: "letters", delay: .1 } });
  const paragraph = (s: string, y: number, size = 14) => text(contentX + 8, y, contentW - 16, s, { size, color: theme.muted, lineHeight: 1.75 }, { anim: { in: "rise", delay: .25 } });
  const portrait = (src: string, x: number, y: number, w: number, h: number, frame: "oval" | "arch" | "rounded" = "arch", rot = 0) => {
    const el = photo(src, x, y, w, h, frame, 2, gold, { rot, anim: { in: "wipe", dur: 1.4, delay: .2 } });
    if (el.type === "image") el.props.frameStyle = style === "doodle" ? "polaroid" : style === "lace" ? "oval" : "lengkung";
    return el;
  };
  const divider = (y: number) => style === "doodle"
    ? deco("ref-doodle-swans", 150, y, 90, 50, "#33312e", ink, { anim: { in: "fade", loop: "float", speed: .5 } })
    : deco("pemisah-sulur", 113, y, 164, 28, gold, leaf, { anim: { in: "wipe", delay: .3 } });

  // Latar dan hiasan berada sebelum isi. Tidak ada lapisan dekoratif di atas widget interaktif.
  function scene(els: El[], index: number, h = 844, transition: Page["transition"] = "rise") {
    let bg: Background = { kind: "color", color: theme.bg };
    const ornaments: El[] = [];
    if (style === "lace") {
      ornaments.push(
        deco("ref-renda-panel", 25, 24, 340, h - 48, theme.surface, theme.surface, { anim: { in: "fade", dur: 1 } }),
        deco("ref-hortensia", 277, -25, 117, 162, flower, leaf, { anim: { in: "bloom", loop: "sway", speed: .3, scroll: "parallax", amount: 18 } }),
        deco("ref-hortensia", -14, h - 179, 120, 166, flower, leaf, { rot: 180, anim: { in: "bloom", loop: "sway", speed: .35, scroll: "parallax", amount: 12 } }),
      );
    } else if (style === "garden") {
      bg = { kind: "gradient", color: "#f7f6ea", color2: index % 2 ? "#e2e9d7" : "#d0ded3", angle: 175 };
      ornaments.push(
        deco("ref-tirai-putih", 0, 0, 390, h, "#fffef8", "#e3e7e1", { anim: { in: "fade", dur: 1.4 } }),
        deco("ref-ronce-taman", 0, -6, 390, 113, "#ffffe6", "#929b48", { anim: { in: "drop", loop: "swing", speed: .3 } }),
        deco("ref-taman-lapis", 0, h - 180, 390, 180, leaf, "#d6a59f", { anim: { in: "fade", scroll: "parallax", amount: 12 } }),
      );
    } else {
      ornaments.push(
        deco("ref-paper-folds", 0, 0, 390, h, "#a6a49c", "#ffffff", { anim: undefined }),
        deco("ref-doodle-spark", 12, 110 + index % 3 * 65, 34, 44, "#33312e", ink, { rot: -10, anim: { in: "bloom", loop: "twinkle", speed: .45 } }),
        deco("ref-doodle-spark", 346, h - 105, 30, 39, ink, "#33312e", { rot: 15, anim: { in: "bloom", loop: "twinkle", speed: .55, delay: .3 } }),
      );
    }
    return page([...ornaments, ...els], bg, transition, h);
  }

  function cover(): Page {
    if (style === "lace") return scene([
      deco("sudut-mawar", 73, 85, 230, 240, "#f4eadc", "#8b987e", { anim: { in: "bloom", delay: .2 } }),
      deco("ref-pasangan-klasik", 103, 87, 184, 232, theme.surface, leaf, { anim: { in: "rise", dur: 1.4 } }),
      label("THE WEDDING OF", 335),
      heading("{pria}", 377, 43),
      text(85, 439, 220, "and", { font: "script", size: 35 }, { anim: { in: "blur", delay: .3 } }),
      heading("{wanita}", 490, 43),
      text(65, 575, 260, "{hari}, {tanggal}", { font: "display", size: 20, letterSpacing: 5 }, { anim: { in: "rise", delay: .5 } }),
      paragraph("{lokasi}", 637, 13), divider(692),
      widget("guest", 59, 748, 272, 89, { anim: { in: "rise", delay: .6 } }),
    ], 0, 900, "curtain");
    if (style === "garden") return scene([
      label("WEDDING INVITATION", 146),
      heading("{pria}", 195, 52),
      text(60, 258, 270, "& {wanita}", { font: "script", size: 48 }, { anim: { in: "blur", delay: .4 } }),
      deco("ref-taman-lapis", 0, 430, 390, 390, leaf, "#efb7b2", { anim: { in: "fade", scroll: "parallax", amount: 24 } }),
      deco("ref-pasangan-hijab", 94, 357, 202, 307, "#f6e7e0", "#785040", { anim: { in: "rise", dur: 1.5, delay: .2 } }),
      text(55, 694, 280, "{hari}, {tanggal}", { font: "display", size: 20 }, { anim: { in: "rise", delay: .6 } }),
      widget("guest", 51, 748, 288, 86, { anim: { in: "rise", delay: .7 } }),
    ], 0, 880, "curtain");
    return scene([
      deco("ref-doodle-swans", 152, 36, 100, 56, "#33312e", ink, { anim: { in: "wipe", delay: .1 } }),
      text(43, 116, 304, "We're getting married", { font: "script", size: 26, color: "#33312e" }, { anim: { in: "letters", delay: .2 } }),
      text(55, 164, 315, "{pria}", { font: "script", size: 56, align: "right", lineHeight: 1.05 }, { rot: -5, anim: { in: "rise", delay: .3 } }),
      text(47, 260, 310, "& {wanita}", { font: "script", size: 51, align: "right", lineHeight: 1.05 }, { rot: -5, anim: { in: "rise", delay: .45 } }),
      deco("ref-doodle-heart", 14, 356, 300, 384, ink, theme.bg, { anim: { in: "wipe", dur: 1.4, delay: .3 } }),
      text(58, 448, 211, "Save the\ndate", { font: "script", size: 39, lineHeight: 1.05 }, { rot: -4, anim: { in: "zoom", delay: .6 } }),
      text(66, 544, 202, "{tanggal}", { font: "script", size: 23 }, { rot: -4, anim: { in: "fade", delay: .8 } }),
      widget("guest", 42, 774, 306, 88, { anim: { in: "rise", delay: .9 } }),
    ], 0, 900, "fade");
  }

  function couple(): Page {
    const x1 = style === "lace" ? 67 : 38, x2 = style === "lace" ? 197 : 209;
    return scene([
      label("DUA HATI, SATU JANJI", 94), heading("Kedua Mempelai", 136, 32),
      portrait("{foto_pria}", x1, 216, 126, 174, style === "doodle" ? "rounded" : "oval", style === "doodle" ? -7 : 0),
      text(x2, 258, 122, "{pria}", { font: "script", size: 30, align: "left" }, { anim: { in: "right", delay: .3 } }),
      text(x2, 312, 122, "Putra dari\n{ortu_pria}", { size: 11, color: theme.muted, align: "left", lineHeight: 1.6 }, { anim: { in: "fade", delay: .4 } }),
      divider(422),
      portrait("{foto_wanita}", x2, 511, 126, 174, style === "doodle" ? "rounded" : "oval", style === "doodle" ? 7 : 0),
      text(x1, 545, 122, "{wanita}", { font: "script", size: 30, align: "right" }, { anim: { in: "left", delay: .3 } }),
      text(x1, 600, 122, "Putri dari\n{ortu_wanita}", { size: 11, color: theme.muted, align: "right", lineHeight: 1.6 }, { anim: { in: "fade", delay: .4 } }),
      paragraph("Dengan bahagia, kami mengundang Anda untuk menjadi bagian dari hari istimewa kami.", 733, 12),
    ], 2, 920, "stack");
  }

  function celebration(): Page {
    const eventX = style === "lace" ? 63 : 41, eventW = 390 - eventX * 2;
    const frame = style !== "doodle" ? [deco("ref-ukir-portal", 48, 321, 294, 481, gold, style === "lace" ? "#906747" : "#b39c75", { anim: { in: "fade", dur: 1.4 } })] : [];
    return scene([
      label("SAVE THE DATE", 96), heading("Hari Bahagia", 143),
      widget("countdown", contentX, 227, contentW, 88, { anim: { in: "zoom", delay: .2 } }),
      ...frame,
      text(73, 416, 244, "Akad & Resepsi", { font: "script", size: 33 }, { anim: { in: "blur", delay: .3 } }),
      widget("event", eventX, 494, eventW, 285, { anim: { in: "rise", delay: .4 } }),
    ], 4, 920, "curtain");
  }

  const storyLine = shape(76, 250, 4, 425, gold);
  const story = scene([
    label("OUR LITTLE STORY", 90), heading("Cerita Kita", 135), storyLine,
    ...[
      ["01", "Awal Pertemuan", "Tuliskan bagaimana kalian pertama kali bertemu."],
      ["02", "Tumbuh Bersama", "Ceritakan momen yang membuat kalian semakin dekat."],
      ["03", "Menuju Selamanya", "Bagikan cerita saat kalian memutuskan untuk menikah."],
    ].flatMap(([number, title, copy], i) => [
      text(60, 250 + i * 158, 38, number, { font: "display", size: 24, color: gold }, { anim: { in: "zoom", delay: i * .15 } }),
      text(108, 248 + i * 158, 204, title, { font: "script", size: 25, align: "left", lineHeight: 1.2 }, { anim: { in: "rise", delay: i * .15 } }),
      text(108, 318 + i * 158, 204, copy, { size: 12, color: theme.muted, align: "left", lineHeight: 1.75 }, { anim: { in: "fade", delay: i * .15 + .2 } }),
    ]), divider(754),
  ], 3, 880, "rise");

  const gallery = scene([
    label("MOMENTS TO REMEMBER", 91), heading("Galeri Kenangan", 137, 31),
    portrait("{galeri1}", contentX, 229, contentW * (style === "doodle" ? .52 : .59), 237, "arch", style === "doodle" ? -5 : 0),
    portrait("{galeri2}", style === "doodle" ? 240 : 225, 251, style === "lace" ? 100 : style === "doodle" ? 109 : 124, 168, "rounded", style === "doodle" ? 7 : 0),
    portrait("{galeri3}", contentX + 5, 497, style === "lace" ? 111 : 129, 176, "rounded", style === "doodle" ? -7 : 0),
    portrait("{galeri4}", 209, 485, style === "lace" ? 116 : 140, 210, "arch", style === "doodle" ? 5 : 0),
    paragraph("Setiap foto menyimpan cerita. Setiap cerita membawa kami ke hari ini.", 739, 12),
  ], 6, 925, "zoom");

  return {
    v: 1, theme,
    opening: { preset: style === "lace" ? "bunga" : style === "garden" ? "tirai" : "amplop", color: style === "lace" ? "#850e0b" : style === "garden" ? "#edefe4" : "#ba4e45", color2: style === "doodle" ? "#f5f3ef" : "#a69664", ink: style === "garden" ? "#6e493b" : "#fff9ec", asset: style === "lace" ? "ref-hortensia" : style === "garden" ? "ref-ronce-taman" : "ref-doodle-swans", title: "{pria} & {wanita}", button: "Buka Undangan", photo: false },
    pages: [
      cover(),
      scene([
        label("BERSAMA DALAM CINTA", 92), heading("Sebuah Awal Baru", 139, 32),
        portrait("{sampul}", 91, 232, 208, 271, style === "doodle" ? "rounded" : "arch", style === "doodle" ? -5 : 0),
        divider(544),
        paragraph("Dengan penuh rasa syukur dan bahagia, kami memohon doa restu untuk memulai perjalanan bersama dalam ikatan pernikahan.", 623),
      ], 1, 900, "zoom"),
      couple(), story, celebration(),
      scene([
        label("MEET US HERE", 95), heading("Tempat Berbahagia", 140, 31),
        paragraph("{lokasi}\n{alamat}", 231, 14),
        widget("map", contentX, 357, contentW, 338, { anim: { in: "zoom", delay: .2 } }),
        divider(744),
      ], 5, 880, "fade"),
      gallery,
      scene([
        label("KEHADIRAN ANDA BERARTI", 90), heading("Sampai Jumpa?", 133),
        paragraph("Kabari kami agar kami dapat menyambut Anda dengan sebaik-baiknya.", 214, 12),
        widget("rsvp", style === "lace" ? 54 : 30, 309, style === "lace" ? 282 : 330, 530, { anim: { in: "rise", delay: .2 } }),
      ], 7, 1010, "rise"),
      scene([
        label("LOVE NOTES", 91), heading("Doa & Ucapan", 138),
        widget("wishes", style === "lace" ? 54 : 30, 259, style === "lace" ? 282 : 330, 590, { anim: { in: "rise", delay: .2 } }),
      ], 8, 1030, "fade"),
      scene([
        label("A LITTLE GIFT OF LOVE", 91), heading("Tanda Kasih", 138), divider(209),
        paragraph("Doa restu dan kehadiran Anda adalah hadiah terindah. Jika ingin berbagi tanda kasih, Anda dapat mengirimkannya melalui amplop digital berikut.", 310),
        widget("gift", contentX, 488, contentW, 280, { anim: { in: "rise", delay: .3 } }),
      ], 9, 920, "curtain"),
      scene([
        label("WITH LOVE & GRATITUDE", 94),
        style === "doodle"
          ? deco("ref-doodle-heart", 110, 196, 170, 218, ink, theme.bg, { anim: { in: "wipe", delay: .2 } })
          : portrait("{sampul}", 110, 194, 170, 224, "oval"),
        heading("Terima Kasih", 464, 36),
        paragraph("Terima kasih telah menjadi bagian dari cerita kami. Sampai bertemu di hari bahagia.", 544),
        text(contentX, 665, contentW, "{pria}\n& {wanita}", { font: "script", size: 37, lineHeight: 1.3 }, { anim: { in: "blur", delay: .4 } }),
        widget("music", 174, 804, 42, 42, { anim: { in: "zoom", delay: .5 } }),
      ], 10, 940, "rise"),
    ],
  };
}

export const REFERENCE_EXAMPLES: { id: string; name: string; note: string; build: () => Doc }[] = [
  { id: "renda-merah", name: "Renda Merah", note: "Merah klasik, renda krem, hortensia sage dan portal ukir; bunga mekar dari sambutan hingga penutup.", build: () => collection("lace") },
  { id: "taman-janji", name: "Taman Janji", note: "Tirai putih tersibak, ronce melati berayun, taman berlapis dan ilustrasi pasangan berhijab.", build: () => collection("garden") },
  { id: "kisah-doodle", name: "Kisah Doodle", note: "Kertas berlipat, tinta merah, angsa dan pasangan memeluk hati; kolase foto dan kilau sketsa bergerak.", build: () => collection("doodle") },
];
