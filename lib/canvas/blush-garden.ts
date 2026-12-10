import type { InvitationEvent } from "@/components/invitation/types";
import { AR_RUM, WEDDING_PRAYER, autoFlexModel } from "@/components/invitation/auto-flex/engine";
import { kit, type Extra } from "./kit";
import { sanitizeDoc, type El, type Page, type Theme } from "./schema";

/** An explicit editable adaptation, not a lossy promise of 1:1 Auto-Flex motion. */
export function blushGardenCanvas(event: InvitationEvent) {
  const m = autoFlexModel(event), p = event.design.palette;
  const theme: Theme = { ...event.design.fonts, ...p, script: "Pinyon Script" };
  const k = kit(theme, "#fffaf4");
  const t = (copy: string, y: number, size = 16, script = false, x = 36, w = 318) => k.text(x, y, w, copy, { size, font: script ? "script" : "body", lineHeight: 1.7 });
  const label = (copy: string, y: number) => k.text(36, y, 318, copy, { size: 11, letterSpacing: 2, color: "#85435e" });
  const art = (key: string, x: number, y: number, w: number, h: number, extra: Extra = {}) => k.asset(`blush-${key}`, x, y, w, h, p.accent, "#93a486", extra);
  const paper = (x: number, y: number, w: number, h: number): El => {
    const el = k.shape(x, y, w, h, "#cdb1b8");
    return el.type === "shape" ? { ...el, props: { ...el.props, fill: "#fffaf4", radius: 2 } } : el;
  };
  const page = (els: El[], h = 900, color = "#fffaf4"): Page => ({ ...k.page(els, { kind: "color", color }, "fade", h), layerOrder: "manual" });
  const mono = m.initials.join(" & ");
  const names = `${m.people[0].nickname}\n&\n${m.people[1].nickname}`;
  const date = "{hari}, {tanggal}";

  const cover = page([
    art("floral-arch", 0, 10, 390, 442), art("hanging-branches", -10, 0, 410, 164),
    label("THE WEDDING OF", 180), t(names, 235, 40, true), t(date, 465, 16),
    k.widget("guest", 36, 555, 318, 135), art("pond-garden", -25, 650, 440, 275),
  ], 930, "#f6e8ed");
  const intro = page([
    art("entrance-card", 82, 20, 226, 283), art("pressed-flowers", 18, 95, 95, 133),
    art("silk-ribbon", 32, 42, 326, 109), art("wax-seal", 248, 242, 52, 52),
    label("A NEW CHAPTER, TOGETHER", 347), t(names, 410, 43, true), t(date, 625, 16),
    art("garden-border", -30, 690, 450, 169),
  ], 860, "#f6e8ed");
  const quote = page([
    ...(m.cover ? [k.photo("{sampul}", 78, 97, 234, 300, "arch", 0, "#fffaf4")] : [art("garden-gazebo", 60, 200, 270, 203, { opacity: .7 }), t(mono, 175, 50, true)]),
     art("window-relief", 45, 45, 300, 375), art("climbing-roses", 12, 110, 95, 268), art("hanging-branches", 13, 8, 360, 144),
    t("We Found Love", 480, 33, true), t(event.quote || AR_RUM, 555), label(event.quoteSource || "QS. AR-RUM: 21", 925),
  ], 1030, "#f9eee7");
  const couple: El[] = [label("BISMILLAHIRRAHMANIRRAHIM", 55), t("Kedua Mempelai", 98, 38, true), t(event.coverNote || "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda untuk hadir dan memberikan doa restu.", 190, 15), art("garden-gazebo", -110, 440, 490, 368, { opacity: .13 })];
  m.people.forEach((person, i) => {
    const y = 390 + i * 720, x = i ? 127 : 42;
    couple.push(paper(x - 6, y - 6, 226, 292));
    if (m.withPhotos && person.photo) couple.push(k.photo(i ? "{foto_wanita}" : "{foto_pria}", x, y, 214, 280, i ? "oval" : "arch", 2, "#b5859f"));
    else couple.push(t(m.initials[i], y + 80, 85, true, x, 214));
    couple.push(art(i ? "bouquet-ivory" : "bouquet-mauve", i ? 265 : 10, y + 195, 115, 122), art("silk-ribbon", i ? 85 : 150, y + 265, 155, 57),
      label(i ? "THE BRIDE" : "THE GROOM", y + 345), t(person.nickname, y + 390, 37, true), t(i ? "{wanita}" : "{pria}", y + 495, 17), t(i ? "{ortu_wanita}" : "{ortu_pria}", y + 555, 15));
  });
  const countdown = page([
    art("pressed-flowers", -20, 40, 140, 196), paper(22, 120, 346, 650), art("silk-ribbon", 30, 75, 330, 121),
    label("SAVE THE DATE", 245), t("Menuju Hari Bahagia", 300, 37, true), t(date, 420, 19),
    k.widget("countdown", 42, 535, 306, 120), art("garden-border", -20, 735, 430, 160),
  ], 900, "#dec0ce");
  const ceremony = page([
    art("hanging-branches", -8, 0, 410, 164), label("OUR CELEBRATION", 60), t("Rangkaian Acara", 100, 37, true),
    art("floral-arch", 35, 190, 320, 363), t(mono, 325, 38, true),
    paper(28, 525, 334, 550), k.widget("event", 42, 550, 306, 500),
    art("garden-gazebo", 125, 1050, 260, 195), k.widget("map", 28, 1260, 334, 330),
  ], 1650, "#d9c2d0");
  const stream = page([
    art("window-relief", 24, 8, 342, 428), art("hanging-branches", 0, 20, 390, 156), paper(30, 110, 330, 480),
    t("Live Streaming", 200, 36, true), t(event.liveStreamUrl || "Tautan siaran akan dibagikan oleh kedua mempelai.", 315, 15),
    t("Doa Pengantin", 700, 36, true), t(WEDDING_PRAYER.arabic, 800, 26), t(WEDDING_PRAYER.translation, 1000), label(WEDDING_PRAYER.source, 1180),
  ], 1280);
  const story: El[] = [label("COLLECTED WITH LOVE", 50), t("The Memory Album", 100, 36, true), paper(20, 190, 350, 570), art("silk-ribbon", 30, 150, 330, 121)];
  if (m.gallery.length) story.push(k.widget("gallery", 36, 250, 318, 430));
  else story.push(art("pond-garden", 35, 290, 320, 200), t(mono, 530, 42, true), t("Ruang untuk kenangan indah.", 640, 15));
  story.push(art("pressed-flowers", 286, 625, 100, 140), t("Love Story", 850, 37, true));
  let storyY = 980;
  if (event.loveStoryItems.length) event.loveStoryItems.forEach(item => {
    const descriptionHeight = Math.max(100, Math.ceil(item.description.length / 34) * 25);
    story.push(art("climbing-roses", 8, storyY, 35, 99), t(item.dateLabel || "", storyY, 12), t(item.title, storyY + 45, 26, true), t(item.description, storyY + 130, 15));
    storyY += descriptionHeight + 220;
  });
  else { story.push(t(event.loveStory || "Cerita perjalanan kami akan dibagikan oleh kedua mempelai.", storyY, 16)); storyY += 280; }
  const gift = page([
    art("pressed-flowers", -20, 20, 130, 182), paper(27, 170, 336, 720), art("entrance-card", 139, 176, 112, 140), label("LETTERS OF LOVE", 345), t("Wedding Gift", 395, 40, true),
    t("Doa restu dan kehadiran Anda adalah hadiah terindah. Buka pilihan berikut jika berkenan berbagi tanda kasih.", 475, 15),
    k.widget("gift", 42, 545, 306, 300), ...(m.options.giftAddress ? [t(`Alamat Kado\n${m.options.giftAddress}`, 1040, 16)] : []),
    art("silk-ribbon", 0, 855, 390, 143), art("wax-seal", 159, 928, 72, 72), t(mono, 950, 15, true),
  ], m.options.giftAddress ? 1380 : 1060, "#e5c6d1");
  const finale = page([
    paper(25, 65, 340, 1540), label("A NOTE FOR THE HAPPY COUPLE", 115), t("Wishes & RSVP", 170, 37, true),
    k.widget("rsvp", 42, 290, 306, 530), k.widget("wishes", 42, 870, 306, 610),
    art("floral-arch", 0, 1720, 390, 442), t(mono, 1880, 38, true), t(names, 2020, 40, true),
    t("Terima Kasih", 2310, 30, true), t(event.closingMessage || "Terima kasih atas doa dan restu Anda.", 2400, 16),
    art("pond-garden", -30, 2670, 450, 281), art("garden-border", -30, 2820, 450, 167),
  ], 3000, "#f7eee7");
  return sanitizeDoc({ v: 1, theme, pageOrder: "manual", opening: { preset: "tirai", color: "#f6e8ed", color2: "#aa687e", ink: "#4c303c", title: names, button: "Masuk ke Undangan", photo: false }, pages: [cover, intro, quote, page(couple, 1880, "#f2d9e2"), countdown, ceremony, stream, page(story, storyY + 80, "#eed6dc"), gift, finale] });
}
