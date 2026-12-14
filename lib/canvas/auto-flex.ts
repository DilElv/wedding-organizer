import type { InvitationEvent } from "@/components/invitation/types";
import { AR_RUM, WEDDING_PRAYER, autoFlexModel } from "@/components/invitation/auto-flex/engine";
import { isAutoFlexKey } from "@/components/invitation/auto-flex/catalog";
import { kit } from "./kit";
import { sanitizeDoc, type Doc, type El, type Page, type Theme } from "./schema";
import { blushGardenCanvas } from "./blush-garden";
import { everlastingCanvas } from "./everlasting";

/**
 * Template yang di Studio disalin persis dari tampilan aslinya (components/studio/snapshot.tsx).
 * Template berbasis adegan/panggung pembuka (Blush, Royal Malay) masih memakai susunan buatan tangan di bawah.
 */
const EXACT_COPY = new Set(["EVERLASTING_ROYAL_GARDEN", "ISLAMIC_NABAWI", "SUNFLOWER_GRACE"]);
export const exactCopy = (template: string) => EXACT_COPY.has(template);
/** Penanda `source` dokumen Studio untuk template ini; draf dengan penanda lain dibuat ulang. */
export const canvasSource = (template: string) => (EXACT_COPY.has(template) ? `${template}__V2` : template);

/**
 * Explicit advanced-editor fork. The public Auto-Flex document is untouched until Publish.
 * Dokumen ditandai `source` = template asal, supaya Studio tahu kapan harus membuat ulang dari template terpilih.
 */
export function autoFlexCanvas(event: InvitationEvent): Doc {
  const doc = event.template === "BLUSH_BLOSSOM" ? blushGardenCanvas(event) : event.template === "EVERLASTING_ROYAL_GARDEN" ? everlastingCanvas(event) : genericCanvas(event);
  return { ...doc, source: event.template };
}

function genericCanvas(event: InvitationEvent): Doc {
  const model = autoFlexModel(event), d = event.design, p = d.palette;
  const theme: Theme = { ...d.fonts, ...p };
  const k = kit(theme, p.surface);
  const text = (copy: string, y: number, size = 16, script = false) => k.text(36, y, 318, copy, { size, font: script ? "script" : "body", lineHeight: 1.65 });
  const head = (label: string) => text(label, 65, 38, true);
  const scene = () => k.asset(`autoflex-${(isAutoFlexKey(event.template) ? event.template : "BLUSH_BLOSSOM").toLowerCase()}`, 0, 0, 390, 325, p.accent, p.bg, { opacity: .22 });
  const page = (els: El[], h = 900): Page => ({ ...k.page([scene(), ...els], { kind: "color", color: p.surface }, "rise", h), layerOrder: "manual" });
  const names = `${model.people[0].nickname}\n&\n${model.people[1].nickname}`;
  const cover = page([text("THE WEDDING OF", 90, 12), text(names, 155, 44, true), text("{hari}, {tanggal}", 430, 17), k.widget("guest", 36, 535, 318, 140)], 900);
  const hero = page([head("A New Chapter"), ...(model.cover ? [k.photo("{sampul}", 60, 180, 270, 360, "arch", 2, p.accent)] : [k.asset(`autoflex-${event.template.toLowerCase()}`, 0, 180, 390, 325, p.accent, p.bg)]), text(names, 580, 37, true)], 960);
  const quote = page([head(model.initials.join(" & ")), text(event.quote || AR_RUM, 220, 17), text("QS. Ar-Rum: 21", 650, 13)], 850);
  const couple: El[] = [head("Kedua Mempelai"), text(event.coverNote || "Assalamualaikum Warahmatullahi Wabarakatuh", 155)];
  model.people.forEach((person, i) => { const y = 300 + i * 610; if (model.withPhotos && person.photo) couple.push(k.photo(i === 0 ? "{foto_pria}" : "{foto_wanita}", 105, y, 180, 230, "oval", 2, p.accent)); else couple.push(text(model.initials[i], y + 70, 76, true)); couple.push(text(person.nickname, y + 260, 35, true), text(i === 0 ? "{pria}" : "{wanita}", y + 335, 17), text(i === 0 ? "{ortu_pria}" : "{ortu_wanita}", y + 410, 14)); });
  const story: El[] = [head("Our Gallery & Love Story")];
  if (model.gallery.length) story.push(k.widget("gallery", 30, 175, 330, 390));
  event.loveStoryItems.forEach((item, i) => story.push(text(`${item.title}\n${item.dateLabel || ""}\n${item.description}`, 650 + i * 260)));
  if (!event.loveStoryItems.length) story.push(text(event.loveStory || "Bersama, memulai sebuah cerita baru.", 650));
  return sanitizeDoc({ v: 1, theme, pageOrder: "manual", opening: { preset: "amplop", color: p.bg, color2: p.accent, ink: p.ink, title: names, button: "Buka Undangan", photo: false }, pages: [
    cover, hero, quote, page(couple, 1650), page([head("Save The Date"), text("{hari}, {tanggal}", 180, 20), k.widget("countdown", 30, 300, 330, 110)], 750),
    page([head("Rangkaian Acara"), k.widget("event", 30, 190, 330, 430), k.widget("map", 30, 730, 330, 310)], 1150),
    page([head("Live Streaming"), text(event.liveStreamUrl || "Tautan siaran dibagikan oleh mempelai.", 200), text("Doa Pengantin", 350, 35, true), text(WEDDING_PRAYER.arabic, 440, 26), text(`${WEDDING_PRAYER.translation}\n${WEDDING_PRAYER.source}`, 600)], 1000),
    page(story, Math.max(1000, 850 + event.loveStoryItems.length * 260)),
    page([head("Wedding Gift"), k.widget("gift", 30, 200, 330, 310), ...(model.options.giftAddress ? [text(`Alamat Kado\n${model.options.giftAddress}`, 630)] : [])], 1000),
    page([head("Wishes & RSVP"), k.widget("rsvp", 30, 180, 330, 540), k.widget("wishes", 30, 820, 330, 580), text("Kami Yang Berbahagia", 1510), text(names, 1590, 36, true), text(event.closingMessage || "Terima kasih atas doa dan restu Anda.", 1810)], 2100),
  ] });
}
