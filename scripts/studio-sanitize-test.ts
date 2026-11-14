// Uji cepat sanitasi dokumen Studio: npx tsx scripts/studio-sanitize-test.ts
import assert from "node:assert/strict";
import { sanitizeDoc } from "../lib/canvas/schema";
import { starterDoc } from "../lib/canvas/starter";

const doc = starterDoc();
const round = sanitizeDoc(JSON.parse(JSON.stringify(doc)));
assert.equal(round.pages.length, doc.pages.length);
assert.equal(round.pages[0].els.length, doc.pages[0].els.length);

const evil = sanitizeDoc({
  v: 1, theme: { ink: "red;}</style><script>", display: "x\"><script>" },
  pages: [{ id: "p", h: 99999, bg: { kind: "image", image: "javascript:alert(1)", color: "#fff" }, els: [
    { id: "a", type: "image", x: 1e9, y: 0, w: 10, h: 10, props: { src: "javascript:alert(1)" } },
    { id: "b", type: "text", x: 0, y: 0, w: 10, h: 10, props: { text: "x".repeat(5000), color: "url(evil)" } },
    { id: "c", type: "bogus", x: 0, y: 0, w: 1, h: 1, props: {} },
  ] }],
});
const s = JSON.stringify(evil);
assert.ok(!s.includes("javascript:"), "url dibersihkan");
assert.ok(!s.includes("<script>"), "tema dibersihkan");
assert.ok(!s.includes("url(evil)"), "warna dibersihkan");
const els = evil.pages[0].els;
assert.ok(els.every((e) => e.type !== ("bogus" as string)), "tipe asing dibuang");
const t = els.find((e) => e.type === "text");
assert.ok(t && t.type === "text" && t.props.text.length <= 2000);
assert.ok(evil.pages[0].h <= 844 * 6);
console.log("sanitize ok", els.length, "elemen");
