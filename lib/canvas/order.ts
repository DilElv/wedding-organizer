import type { Page } from "./schema";

export function pageRole(page: Page, index: number, length: number) {
  const has = (kind: string) => page.els.some(el => el.type === "widget" && el.props.widget === kind);
  const text = page.els.filter(el => el.type === "text").map(el => el.props.text).join(" ");
  if (has("guest")) return "cover";
  if (index === length - 1 && /terima kasih|matur nuwun|hatur nuhun|gratitude/i.test(text)) return "closing";
  if (has("event") || has("countdown")) return "event";
  if (has("map")) return "location";
  if (has("rsvp")) return "rsvp";
  if (has("wishes")) return "wishes";
  if (has("gift")) return "gift";
  if (page.els.some(el => el.type === "image" && /\{foto_(pria|wanita)\}/.test(el.props.src)) || /\{ortu_/.test(text)) return "couple";
  if (index === 0) return "cover";
  if (page.els.some(el => el.type === "image" && /\{galeri/.test(el.props.src)) && !/story|kisah|cerita/i.test(text)) return "gallery";
  if (/story|kisah|cerita kami|cerita kita/i.test(text)) return "story";
  if (index < 4) return "greeting";
  return "story";
}

export function orderPages(pages: Page[]) {
  const roles = ["cover", "greeting", "couple", "event", "location", "story", "gallery", "rsvp", "wishes", "gift", "closing"];
  return pages.map((page, i) => ({ page, rank: roles.indexOf(pageRole(page, i, pages.length)) }))
    .sort((a, b) => a.rank - b.rank).map(item => item.page);
}
