import sharp from "sharp";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = "docs/ref-images/frames";
for (const row of JSON.parse(readFileSync(path.join(root, "manifest.json"), "utf8"))) {
  const overlays = [];
  for (const [i, second] of row.seconds.entries()) {
    const file = path.join(root, row.slug, `${String(second).padStart(2, "0")}s.png`);
    const input = await sharp(file).resize(300, 534).png().toBuffer();
    overlays.push({ input, left: (i % 4) * 300, top: Math.floor(i / 4) * 566 + 32 });
    const label = Buffer.from(`<svg width="300" height="32"><rect width="300" height="32" fill="white"/><text x="10" y="23" font-size="22" fill="black">${second}s</text></svg>`);
    overlays.push({ input: label, left: (i % 4) * 300, top: Math.floor(i / 4) * 566 });
  }
  await sharp({ create: { width: 1200, height: Math.ceil(row.seconds.length / 4) * 566, channels: 3, background: "#dedede" } }).composite(overlays).png().toFile(path.join(root, row.slug, "contact.png"));
}
