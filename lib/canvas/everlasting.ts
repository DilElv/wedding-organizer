import type { InvitationEvent } from "@/components/invitation/types";
import { AR_RUM, autoFlexModel } from "@/components/invitation/auto-flex/engine";
import { EV } from "@/components/invitation/auto-flex/themes/everlasting/assets";
import { kit, type Extra } from "./kit";
import { evAssetId } from "./asset-ids";
import { sanitizeDoc, type Background, type El, type Page, type Theme } from "./schema";

type Key = keyof typeof EV;

/**
 * The Everlasting sebagai dokumen Studio yang bisa diedit bebas: chapter, ornamen, dan latar
 * memakai aset asli template (ev-*), jadi tampilannya tetap terasa template yang sama.
 */
export function everlastingCanvas(event: InvitationEvent) {
  const m = autoFlexModel(event), p = event.design.palette;
  const burgundy = "#6b1a2c", gold = "#b08a4a", ink = "#3b2a26", ivory = "#fbf5ea";
  const theme: Theme = { ...event.design.fonts, ...p };
  const k = kit(theme, "#fffaf1");
  const t = (copy: string, y: number, size = 16, script = false, color = ink, x = 36, w = 318) => k.text(x, y, w, copy, { size, font: script ? "script" : "body", lineHeight: 1.6, color });
  const kicker = (copy: string, y: number, color = gold) => k.text(36, y, 318, copy, { size: 11, letterSpacing: 3, color, upper: true });
  const title = (a: string, b: string, y: number, light = false) => [
    k.text(36, y, 318, a, { size: 30, font: "display", color: light ? ivory : burgundy, lineHeight: 1.15 }),
    k.text(36, y + 40, 318, b, { size: 38, font: "script", color: light ? "#e9cf94" : burgundy, lineHeight: 1.15 }),
  ];
  // Lebar w; tinggi mengikuti rasio asli aset.
  const art = (key: Key, x: number, y: number, w: number, extra: Extra = {}) => k.asset(evAssetId(key), x, y, w, Math.round((w * EV[key].h) / EV[key].w), gold, burgundy, extra);
  const bg = (key: "bgIvoryPaper" | "bgIvoryDamask" | "bgBurgundyDamask" | "bgOliveDamask", overlay = 0.1): Background => ({ kind: "image", color: ivory, image: EV[key].src, overlay, overlayColor: "#000000" });
  const page = (els: El[], h: number, background: Background): Page => ({ ...k.page(els, background, "fade", h), layerOrder: "manual" });
  const names = `${m.people[0].nickname}\n&\n${m.people[1].nickname}`;
  const mono = `${m.initials[0]} & ${m.initials[1]}`;
  const date = "{hari}, {tanggal}";
  const corners = (h: number) => [art("cornerLeft", 6, 6, 110), art("cornerRight", 274, 6, 110), art("cornerLeft", 6, h - 98, 110, { rot: 0, flipX: false, opacity: 1 }), art("cornerRight", 274, h - 98, 110)];

  const cover = page([
    ...corners(900),
    art("crown", 160, 120, 70, { anim: { in: "fade", delay: 0.2, loop: "shimmer" } }),
    kicker("The Wedding Of", 190),
    t(names, 222, 40, true, burgundy),
    art("envelopeCover", 115, 520, 160), t(mono, 575, 20, true, burgundy, 165, 70), art("waxSeal", 177, 650, 36),
    art("floralCallaRose", 238, 655, 76),
    k.widget("guest", 46, 730, 298, 120),
  ], 900, bg("bgIvoryPaper", 0));

  const hero = page([
    art("curtainLeft", -20, 0, 210), art("curtainRight", 200, 0, 210), art("chandelier", 160, 0, 70, { anim: { in: "fade", loop: "swing" } }),
    kicker("Wedding Invitation", 165),
    ...title("Behind the", "Velvet Curtain", 190),
    ...(m.withPhotos && m.cover ? [k.photo("{sampul}", 85, 300, 220, 238, "oval", 0, gold)] : [t(mono, 380, 52, true, burgundy)]),
    art("frameRococo", 65, 280, 260),
    art("bouquetRose", 20, 470, 110), art("floralUrn", 290, 490, 85),
    t(names, 600, 38, true, burgundy),
    k.text(36, 800, 318, date, { size: 13, letterSpacing: 3, color: ink, upper: true }),
    art("flourish1", 95, 840, 200),
  ], 900, bg("bgIvoryPaper", 0));

  const storybook = page([
    art("sprayCorner", -14, 14, 120), art("vineRose", 340, 330, 56, { flipX: true }),
    art("divider", 115, 40, 160),
    kicker("Chapter Three", 85), ...title("A Love Written", "in Time", 105),
    art("storybookPedestal", 70, 200, 250), t(mono, 268, 28, true, burgundy, 95, 90), t(`Est.\n${new Date(event.eventDate).getFullYear()}`, 262, 13, false, burgundy, 205, 80),
    t(event.quote || AR_RUM, 520, 16),
    kicker(event.quote && event.quote !== AR_RUM ? event.quoteSource || "" : event.quoteSource || "QS. Ar-Rum: 21", 760),
    art("nameBanner", 70, 800, 250), t(`${m.people[0].nickname} & ${m.people[1].nickname}`, 862, 22, true, burgundy, 95, 200),
  ], 1020, bg("bgIvoryPaper", 0));

  const couple: El[] = [
    art("garlandOrchid", 115, 6, 160),
    kicker("Chapter Four", 170), ...title("Two Souls,", "One Destiny", 190),
    t(m.options.greeting === "-" ? "" : m.options.greeting || "Bismillahirrahmanirrahim", 300, 24, true, burgundy),
    t(m.options.introText === "-" ? "" : m.options.introText || "Dengan memohon rahmat dan ridha Allah SWT, kami mempersatukan dua hati dalam ikatan suci pernikahan.", 350, 15),
  ];
  [m.people[1], m.people[0]].forEach((person, i) => {
    const y = 470 + i * 470, left = i === 0;
    const px = left ? 28 : 212, cx = left ? 190 : 30;
    if (m.withPhotos && person.photo) couple.push(k.photo(person.gender === "pria" ? "{foto_pria}" : "{foto_wanita}", px + 18, y + 22, 114, 150, "oval", 0, gold));
    else couple.push(t(m.initials[person.gender === "pria" ? 0 : 1], y + 60, 56, true, burgundy, px, 150));
    couple.push(art("frameGoldOval", px, y, 150), art("floralPeonyHydrangea", px + (left ? 95 : -25), y + 140, 80));
    couple.push(
      k.text(cx, y + 30, 170, person.gender === "pria" ? "The Groom" : "The Bride", { size: 11, letterSpacing: 3, color: gold, upper: true, align: left ? "left" : "right" }),
      k.text(cx, y + 55, 170, person.nickname, { size: 34, font: "script", color: burgundy, align: left ? "left" : "right", lineHeight: 1.1 }),
      k.text(cx, y + 110, 170, person.gender === "pria" ? "{pria}" : "{wanita}", { size: 15, weight: 600, color: ink, align: left ? "left" : "right" }),
      k.text(cx, y + 145, 170, person.gender === "pria" ? "{ortu_pria}" : "{ortu_wanita}", { size: 13, color: ink, align: left ? "left" : "right", lineHeight: 1.5 }),
    );
    if (i === 0) couple.push(t("&", y + 330, 44, true, gold));
  });
  couple.push(art("vineBlush", -6, 620, 52), art("vineRose", 344, 1040, 52, { flipX: true }));

  const saveDate = page([
    art("flourish2", 95, 30, 200),
    art("pocketWatch", 12, 150, 70, { anim: { in: "fade", loop: "sway" } }), art("hourglass", 330, 150, 48),
    art("iconCalendar", 170, 100, 50),
    kicker("Chapter Five", 170, "#e9cf94"), ...title("Save", "Our Date", 190, true),
    t(date, 320, 20, false, ivory),
    t(`${m.people[0].nickname} & ${m.people[1].nickname}`, 380, 30, true, "#e9cf94"),
    k.widget("countdown", 30, 460, 330, 120),
  ], 700, bg("bgBurgundyDamask", 0.05));

  const ceremony = page([
    art("sconce", 8, 26, 56), art("sconce", 326, 26, 56),
    art("floralPeony", 10, 150, 80), art("palaceArch", 85, 20, 220), art("floralPeony", 300, 150, 80, { flipX: true }),
    kicker("Chapter Six", 270), ...title("The Wedding", "Ceremony", 290),
    art("iconRings", 175, 400, 40),
    k.widget("event", 30, 450, 330, 460),
  ], 960, bg("bgIvoryPaper", 0));

  const venue = page([
    art("lantern", 16, 0, 46), art("lantern", 328, 0, 46),
    kicker("Chapter Seven", 70), ...title("Journey to", "Our Venue", 90),
    art("vignetteBalcony", 75, 230, 240), art("floralRosesCluster", 250, 410, 100),
    art("divider", 115, 500, 160),
    k.widget("map", 30, 550, 330, 300),
  ], 910, bg("bgIvoryDamask", 0));

  const story: El[] = [
    art("vineBlush", 330, 20, 52, { flipX: true }),
    kicker("Chapter Eight", 70), ...title("Our Love", "Story", 90),
  ];
  let storyY = 210;
  if (event.loveStoryItems.length) event.loveStoryItems.forEach((item) => {
    const lines = Math.max(2, Math.ceil(item.description.length / 36));
    story.push(k.shape(36, storyY, 318, 90 + lines * 24, gold), kicker(item.dateLabel || "", storyY + 18), t(item.title, storyY + 40, 22, true, burgundy), t(item.description, storyY + 78, 14, false, ink, 50, 290));
    storyY += 120 + lines * 24;
  });
  else { story.push(t(event.loveStory || "Cerita perjalanan kami akan dibagikan oleh kedua mempelai.", storyY, 16)); storyY += 120; }
  story.push(art("envelopeLace", 120, storyY + 10, 150), art("birdcage", 300, storyY - 40, 70));

  const gallery = page([
    art("garlandSwag", 115, 6, 160),
    kicker("Chapter Nine", 170), ...title("The Royal", "Memories", 190),
    k.widget("gallery", 30, 300, 330, 430),
    art("laceFan", 10, 740, 80),
  ], 860, bg("bgIvoryDamask", 0));

  const letter = page([
    art("candleGlass", 320, 40, 50), art("envelopeLace", 105, 40, 180),
    k.shape(30, 200, 330, 560, gold),
    kicker("Chapter Ten", 230), ...title("A Letter", "From Us", 250),
    t(event.coverNote?.replaceAll("{nama}", "{tamu}") || "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menjadi bagian dari hari yang telah lama kami nantikan.\n\nKehadiran dan doa restu Anda akan menjadi hadiah terindah yang kami simpan sepanjang perjalanan kami.", 360, 15, false, ink, 50, 290),
    t("With love,", 640, 14, false, gold), t(`${m.people[0].nickname} & ${m.people[1].nickname}`, 670, 28, true, burgundy),
    art("sprayOrchid", -6, 760, 120), art("bouquetCalla", 280, 690, 90),
  ], 880, bg("bgIvoryPaper", 0));

  const rsvp = page([
    art("floralOrchid", -10, 120, 70), art("floralOrchid", 330, 120, 70, { flipX: true }), art("tiara", 160, 30, 70),
    kicker("Chapter Eleven", 110), ...title("Your Presence", "Is a Gift", 130),
    k.widget("rsvp", 30, 250, 330, 520),
    art("candleGlass", 16, 800, 46), art("candleGlass", 328, 800, 46), art("flourish2", 95, 790, 200),
  ], 900, bg("bgIvoryDamask", 0));

  const wishes = page([
    art("flourish3", 95, 30, 200), art("sprayOrchid", 280, 20, 120, { flipX: true }),
    kicker("Chapter Twelve", 110, "#e9cf94"), ...title("The Book", "of Wishes", 130, true),
    k.widget("wishes", 30, 250, 330, 560),
    art("floralPeonyHydrangea", 150, 830, 90),
  ], 960, bg("bgOliveDamask", 0.05));

  const gift = m.options.giftAddress || event.envelopeAccounts.length ? page([
    kicker("Chapter Thirteen", 50), ...title("A Token", "of Love", 70),
    art("candelabra", 30, 180, 80), art("envelopeIvory", 115, 210, 160), art("iconGift", 175, 240, 40), art("candelabra", 280, 180, 80, { flipX: true }),
    t("Doa restu Anda adalah karunia terindah bagi kami. Namun jika memberi merupakan tanda kasih Anda, kami menerimanya dengan penuh syukur.", 330, 15),
    k.widget("gift", 30, 450, 330, 320),
    ...(m.options.giftAddress ? [t(`Kirim Hadiah\n${m.options.giftAddress}`, 790, 14)] : []),
    art("giftBox", 300, m.options.giftAddress ? 880 : 790, 70), art("boutonniere", 16, m.options.giftAddress ? 880 : 790, 64),
  ], m.options.giftAddress ? 980 : 890, bg("bgIvoryDamask", 0)) : null;

  const closing = page([
    art("palace", 40, 30, 310, { opacity: 0.55 }), art("garlandSwag", 110, 0, 170),
    kicker("Chapter Fourteen", 280), t("Thank You", 305, 52, true, burgundy),
    t(event.closingMessage || "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.", 400, 15),
    t(names, 520, 36, true, burgundy),
    k.text(36, 700, 318, date, { size: 13, letterSpacing: 3, color: ink, upper: true }),
    t(mono, 750, 28, true, gold),
    art("gardenFountain", 95, 820, 200), art("bouquetRose", 10, 940, 110), art("floralCallaRose", 280, 980, 100),
  ], 1080, bg("bgIvoryPaper", 0));

  return sanitizeDoc({
    v: 1, theme, pageOrder: "manual",
    opening: { preset: "tirai", color: "#5e0c21", color2: "#c9a25a", ink: "#f6e3b4", title: mono, button: "Open Invitation", photo: false },
    pages: [cover, hero, storybook, page(couple, 1440, bg("bgIvoryDamask", 0)), saveDate, ceremony, venue, page(story, storyY + 220, bg("bgIvoryPaper", 0)), gallery, letter, rsvp, wishes, ...(gift ? [gift] : []), closing],
  });
}
