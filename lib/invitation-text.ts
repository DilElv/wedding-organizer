import { ZONE_LABEL } from "./datetime";

/** Keep the client's birth-order wording, but never prepend a second relationship label. */
export function parentDescription(value: string | null | undefined, gender?: "pria" | "wanita") {
  let text = (value ?? "").trim();
  while (/^(?:putra|putri|anak)\s+dari\s+(?=(?:putra|putri|anak)\b)/i.test(text)) {
    text = text.replace(/^(?:putra|putri|anak)\s+dari\s+/i, "");
  }
  if (!text || !gender || /^(?:putra|putri|anak)\b/i.test(text)) return text;
  return `${gender === "pria" ? "Putra" : "Putri"} dari ${text}`;
}

/** A timezone is printed once, with the last clock value kept together on narrow screens. */
export function invitationTime(value: string, timezone: string) {
  const time = value.trim().replace(/\s*(?:WIB|WITA|WIT)\s*$/i, "")
    .replace(/(\d{1,2}):(\d{2})/g, "$1.$2").replace(/\s*[-–—]\s*/g, " – ");
  return time ? `${time}${ZONE_LABEL[timezone] ? `\u00a0${ZONE_LABEL[timezone]}` : ""}` : "";
}

export const IDEAL_INVITATION_LENGTHS = { nickname: 25, fullName: 50, parents: 100, venue: 60, address: 160 } as const;
export type InvitationTextField = keyof typeof IDEAL_INVITATION_LENGTHS;

// Two comfortable lines for names, four for family/address copy. Warnings are advisory, not truncation.
export function idealTextLength(width: number, size: number, lines: number, spacing = 0) {
  return Math.max(8, Math.floor(width / (size * (.52 + Math.max(0, spacing) / 100))) * lines);
}

export function contrastRatio(foreground: string, background: string) {
  const luminance = (hex: string) => {
    const values = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
  };
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

/** Preserve the palette whenever it meets WCAG AA for normal text. */
export function readableInk(ink: string, background: string) {
  if (!/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(ink) || !/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(background)) return ink;
  if (contrastRatio(ink, background) >= 4.5) return ink;
  return contrastRatio("#ffffff", background) > contrastRatio("#17221d", background) ? "#ffffff" : "#17221d";
}
