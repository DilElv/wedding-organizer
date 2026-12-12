/** Phase one. Future reference themes register here without changing the flow engine. */
export const AUTO_FLEX_KEYS = ["BLUSH_BLOSSOM", "ROMANTIC_01", "SUNFLOWER_GRACE", "ISLAMIC_NABAWI", "EVERLASTING_ROYAL_GARDEN"] as const;
export type AutoFlexKey = typeof AUTO_FLEX_KEYS[number];
export const isAutoFlexKey = (key: string): key is AutoFlexKey => (AUTO_FLEX_KEYS as readonly string[]).includes(key);
export type AutoFlexOptions = { version: 1; photoMode: "with" | "without"; groomNickname: string; brideNickname: string; groomInstagram: string; brideInstagram: string; giftAddress: string; greeting: string; introText: string };

export function autoFlexOptions(raw?: unknown): AutoFlexOptions {
  const value = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  const text = (key: string, max: number) => typeof value[key] === "string" ? value[key].trim().slice(0, max) : "";
  const instagram = (key: string) => { const url = text(key, 2000); return /^https?:\/\//i.test(url) ? url : ""; };
  return { version: 1, photoMode: value.photoMode === "without" ? "without" : "with", groomNickname: text("groomNickname", 80), brideNickname: text("brideNickname", 80), groomInstagram: instagram("groomInstagram"), brideInstagram: instagram("brideInstagram"), giftAddress: text("giftAddress", 500), greeting: text("greeting", 120), introText: text("introText", 400) };
}
