// Kurasi aset template "The Everlasting — Victorian Royal Garden".
// Sumber asli tetap di public/Wedding-Asset-Library-XL (fallback); hasil optimasi ditulis terpisah
// ke public/auto-flex/everlasting beserta asset-manifest.json.
// Jalankan: node scripts/process-everlasting-assets.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const SRC = "public/Wedding-Asset-Library-XL";
const OUT = "public/auto-flex/everlasting";
mkdirSync(OUT, { recursive: true });

/** Buang potongan sprite tetangga: simpan komponen alpha yang besar saja. */
function keepMainComponents(data, width, height, minShare = 0.04) {
  const label = new Int32Array(width * height).fill(-1);
  const sizes = [];
  const stack = [];
  for (let start = 0; start < width * height; start++) {
    if (label[start] !== -1 || data[start * 4 + 3] < 24) continue;
    const id = sizes.length; let size = 0; stack.push(start); label[start] = id;
    while (stack.length) {
      const p = stack.pop(); size++;
      const x = p % width, y = (p - x) / width;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const q = ny * width + nx;
        if (label[q] === -1 && data[q * 4 + 3] >= 24) { label[q] = id; stack.push(q); }
      }
    }
    sizes.push(size);
  }
  const largest = Math.max(0, ...sizes);
  let removed = 0;
  for (let p = 0; p < width * height; p++) {
    const id = label[p];
    // Piksel semi-transparan tipis (alpha < 24) di sekitar komponen kecil ikut dibersihkan.
    if ((id >= 0 && sizes[id] < largest * minShare)) { data[p * 4 + 3] = 0; removed++; }
  }
  return removed;
}

/** Jadikan ruang ivory di dalam bingkai transparan, agar foto bisa diletakkan di belakang frame. */
function openWindow(data, width, height, seeds, tolerance = 34) {
  const [r0, g0, b0] = (() => { const [sx, sy] = seeds[0]; const i = (sy * width + sx) * 4; return [data[i], data[i + 1], data[i + 2]]; })();
  const seen = new Uint8Array(width * height); const stack = [];
  for (const [x, y] of seeds) stack.push(y * width + x);
  let opened = 0;
  while (stack.length) {
    const p = stack.pop(); if (seen[p]) continue; seen[p] = 1;
    const i = p * 4; const d = Math.abs(data[i] - r0) + Math.abs(data[i + 1] - g0) + Math.abs(data[i + 2] - b0);
    if (d > tolerance * 3 || data[i + 3] < 200) continue;
    data[i + 3] = 0; opened++;
    const x = p % width, y = (p - x) / width;
    if (x > 0) stack.push(p - 1); if (x < width - 1) stack.push(p + 1); if (y > 0) stack.push(p - width); if (y < height - 1) stack.push(p + width);
  }
  return opened;
}

const ASSETS = [
  // [nama semantik, sumber, opsi]
  ["bg-ivory-paper", "01-Backgrounds/ivory-paper.webp", { quality: 80 }],
  ["bg-ivory-damask", "01-Backgrounds/ivory-damask.webp", { quality: 80 }],
  ["bg-burgundy-damask", "01-Backgrounds/burgundy-damask.webp", { quality: 80 }],
  ["bg-olive-damask", "01-Backgrounds/olive-damask.webp", { quality: 80 }],
  ["bg-floral-frame", "01-Backgrounds/XL-Generated/background_01_01.webp", { quality: 88 }],
  ["bg-royal-damask", "01-Backgrounds/XL-Generated/background_01_02.webp", { quality: 88 }],
  ["bg-leaf-parchment", "01-Backgrounds/XL-Generated/background_03_02.webp", { quality: 88 }],
  ["bg-forest-damask", "01-Backgrounds/XL-Generated/background_04_01.webp", { quality: 88 }],
  ["vignette-balcony", "01-Backgrounds/XL-Generated/background_03_01.webp", { quality: 86 }],
  ["corner-left", "10-Ornaments-Dividers/corner-left.png", {}],
  ["corner-right", "10-Ornaments-Dividers/corner-right.png", {}],
  ["envelope-cover", "07-Envelopes-Stationery/cover-envelope.png", {}],
  ["wax-seal", "07-Envelopes-Stationery/burgundy-wax-seal.png", {}],
  ["curtain-left", "02-Curtains-Fabrics/burgundy-velvet-left.png", {}],
  ["curtain-right", "02-Curtains-Fabrics/burgundy-velvet-right.png", {}],
  ["frame-rococo", "05-Vintage-Frames/portrait-rococo-frame.png", { window: [[246, 250], [200, 300], [300, 200]] }],
  ["frame-gold-oval", "05-Vintage-Frames/antique-gold-oval.png", {}],
  ["card-portrait", "05-Vintage-Frames/portrait-card.png", {}],
  ["name-banner", "05-Vintage-Frames/name-banner.png", {}],
  ["bouquet-rose", "03-Flowers-Botanicals/burgundy-rose-bouquet.png", {}],
  ["bouquet-calla", "03-Flowers-Botanicals/calla-lily-bouquet.png", {}],
  ["floral-urn", "03-Flowers-Botanicals/XL-Generated/floral_02_02.png", { clean: true }],
  ["floral-peony", "03-Flowers-Botanicals/XL-Generated/floral_03_05.png", { clean: true }],
  ["floral-orchid", "03-Flowers-Botanicals/XL-Generated/floral_04_04.png", { clean: true }],
  ["floral-rose", "03-Flowers-Botanicals/XL-Generated/floral_05_01.png", { clean: true }],
  ["floral-peony-hydrangea", "03-Flowers-Botanicals/XL-Generated/floral_06_05.png", { clean: true }],
  ["floral-calla-rose", "03-Flowers-Botanicals/XL-Generated/floral_07_03.png", { clean: true }],
  ["floral-roses-cluster", "03-Flowers-Botanicals/XL-Generated/floral_01_05.png", { clean: true }],
  ["garland-swag", "03-Flowers-Botanicals/XL-Generated/floral_02_01.png", { clean: true }],
  ["garland-orchid", "03-Flowers-Botanicals/XL-Generated/floral_02_04.png", { clean: true }],
  ["vine-rose", "03-Flowers-Botanicals/XL-Generated/floral_04_01.png", { clean: true }],
  ["vine-blush", "03-Flowers-Botanicals/XL-Generated/floral_04_03.png", { clean: true }],
  ["spray-corner", "03-Flowers-Botanicals/XL-Generated/floral_03_03.png", { clean: true }],
  ["spray-orchid", "03-Flowers-Botanicals/XL-Generated/floral_07_06.png", { clean: true }],
  ["boutonniere", "03-Flowers-Botanicals/XL-Generated/floral_05_03.png", { clean: true }],
  ["chandelier", "09-Royal-Decorations/XL-Generated/decor_01_02.png", { clean: true }],
  ["crown", "09-Royal-Decorations/XL-Generated/decor_07_03.png", { clean: true }],
  ["tiara", "09-Royal-Decorations/XL-Generated/decor_07_04.png", { clean: true }],
  ["ring-box", "09-Royal-Decorations/XL-Generated/decor_05_02.png", { clean: true }],
  ["pocket-watch", "09-Royal-Decorations/XL-Generated/decor_03_02.png", { clean: true }],
  ["hourglass", "09-Royal-Decorations/XL-Generated/decor_03_03.png", { clean: true }],
  ["lantern", "09-Royal-Decorations/XL-Generated/decor_03_04.png", { clean: true }],
  ["birdcage", "09-Royal-Decorations/XL-Generated/decor_01_06.png", { clean: true }],
  ["gramophone", "09-Royal-Decorations/XL-Generated/decor_01_05.png", { clean: true }],
  ["gift-box", "09-Royal-Decorations/XL-Generated/decor_06_05.png", { clean: true }],
  ["gazebo", "09-Royal-Decorations/XL-Generated/decor_01_04.png", { clean: true }],
  ["sconce", "09-Royal-Decorations/XL-Generated/decor_04_03.png", { clean: true }],
  ["lace-fan", "09-Royal-Decorations/XL-Generated/decor_07_06.png", { clean: true }],
  ["hand-mirror", "09-Royal-Decorations/XL-Generated/decor_07_05.png", { clean: true }],
  ["candle-glass", "09-Royal-Decorations/XL-Generated/decor_03_06.png", { clean: true }],
  ["storybook-pedestal", "09-Royal-Decorations/storybook-pedestal.png", {}],
  ["candelabra", "09-Royal-Decorations/gold-candelabra.png", {}],
  ["palace", "08-Architecture/european-palace.png", {}],
  ["palace-arch", "08-Architecture/palace-arch.png", {}],
  ["garden-fountain", "04-Trees-Gardens/garden-fountain.png", {}],
  ["envelope-lace", "07-Envelopes-Stationery/ivory-lace-envelope.png", {}],
  ["envelope-ivory", "07-Envelopes-Stationery/ivory-envelope-blank.png", {}],
  ["letter-pocket", "07-Envelopes-Stationery/XL-Generated/stationery_03_05.png", { clean: 0.2 }],
  ["lace-rectangle", "06-Lace-Decorations/ivory-rectangle-lace-border.png", {}],
  ["divider", "10-Ornaments-Dividers/divider.png", {}],
  ["flourish-1", "10-Ornaments-Dividers/gold-flourish-1.png", {}],
  ["flourish-2", "10-Ornaments-Dividers/gold-flourish-2.png", {}],
  ["flourish-3", "10-Ornaments-Dividers/gold-flourish-3.png", {}],
  ["tassel", "11-Ribbons-Tassels/gold-tassel.png", {}],
  ["icon-calendar", "13-Wedding-Icons/calendar-gold.png", { resize: 160 }],
  ["icon-clock", "13-Wedding-Icons/clock-gold.png", { resize: 160 }],
  ["icon-location", "13-Wedding-Icons/location-gold.png", { resize: 160 }],
  ["icon-rings", "13-Wedding-Icons/rings-gold.png", { resize: 160 }],
  ["icon-gift", "13-Wedding-Icons/gift-gold.png", { resize: 160 }],
];

const manifest = { template: "EVERLASTING_ROYAL_GARDEN", slug: "the-everlasting-royal-garden", generatedBy: "scripts/process-everlasting-assets.mjs", sourceRoot: SRC, assets: [] };
for (const [name, source, options] of ASSETS) {
  const input = path.join(SRC, source);
  let image = sharp(input).ensureAlpha();
  const meta = await sharp(input).metadata();
  const notes = [];
  if (options.clean || options.window) {
    const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
    if (options.clean) notes.push(`removed ${keepMainComponents(data, info.width, info.height, typeof options.clean === "number" ? options.clean : 0.04)} stray sprite pixels`);
    if (options.window) notes.push(`opened ${openWindow(data, info.width, info.height, options.window)} interior pixels as photo window`);
    image = sharp(data, { raw: info });
  }
  // Trim tepi transparan agar ukuran render mengikuti artwork, bukan kanvas kosong.
  if (meta.hasAlpha) image = sharp(await image.png().toBuffer()).trim({ threshold: 1 });
  if (options.resize) image = image.resize(options.resize, options.resize, { fit: "inside" });
  const file = `${name}.webp`;
  const result = await image.webp({ quality: options.quality ?? 90, alphaQuality: 95, effort: 6, smartSubsample: true }).toFile(path.join(OUT, file));
  manifest.assets.push({ name, file: `/auto-flex/everlasting/${file}`, source: `${SRC}/${source}`, width: result.width, height: result.height, bytes: statSync(path.join(OUT, file)).size, notes });
  console.log(`${name.padEnd(24)} ${String(result.width).padStart(4)}x${String(result.height).padEnd(4)} ${(result.size / 1024).toFixed(0).padStart(4)}KB ${notes.join("; ")}`);
}
writeFileSync(path.join(OUT, "asset-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n${manifest.assets.length} assets → ${OUT}`);

// Thumbnail pemilih template: komposisi surat kerajaan dari aset terkurasi (bukan screenshot).
{
  const at = (name) => path.join(OUT, `${name}.webp`);
  const W = 800, H = 600;
  const bg = await sharp(at("bg-ivory-damask")).resize(W, H, { fit: "cover" }).toBuffer();
  const envelope = await sharp(at("envelope-cover")).resize({ height: 430 }).toBuffer();
  const envMeta = await sharp(envelope).metadata();
  const corner = (name, flipY) => sharp(at(name)).resize({ width: 190 }).flip(flipY).toBuffer();
  const curtainL = await sharp(at("curtain-left")).resize({ width: 300 }).toBuffer();
  const curtainR = await sharp(at("curtain-right")).resize({ width: 300 }).toBuffer();
  const rose = await sharp(at("bouquet-rose")).resize({ width: 210 }).toBuffer();
  const calla = await sharp(at("floral-calla-rose")).resize({ width: 190 }).flop().toBuffer();
  await sharp(bg).composite([
    { input: await corner("corner-left", true), left: 0, top: H - 160 },
    { input: await corner("corner-right", true), left: W - 190, top: H - 160 },
    { input: curtainL, left: 0, top: 0 },
    { input: curtainR, left: W - 300, top: 0 },
    { input: envelope, left: Math.round((W - envMeta.width) / 2), top: 110 },
    { input: rose, left: 70, top: H - 230 },
    { input: calla, left: W - 260, top: H - 170 },
  ]).webp({ quality: 84 }).toFile(path.join(OUT, "thumbnail.webp"));
  console.log("thumbnail.webp 800x600");
}

// Mask jendela foto bingkai rococo: foto mengikuti bentuk ruang dalam bingkai secara presisi.
{
  const file = path.join(OUT, "frame-rococo.webp");
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, mask = Buffer.alloc(W * H * 4, 0), seen = new Uint8Array(W * H);
  const stack = [Math.round(H * 0.55) * W + Math.round(W * 0.55)];
  while (stack.length) {
    const p = stack.pop(); if (seen[p]) continue; seen[p] = 1;
    if (data[p * 4 + 3] > 200) continue;
    mask[p * 4] = mask[p * 4 + 1] = mask[p * 4 + 2] = 255; mask[p * 4 + 3] = 255;
    const x = p % W, y = (p - x) / W;
    if (x > 0) stack.push(p - 1); if (x < W - 1) stack.push(p + 1); if (y > 0) stack.push(p - W); if (y < H - 1) stack.push(p + W);
  }
  // Sedikit diperlebar agar tepi foto tersembunyi di bawah ornamen bingkai, tanpa celah.
  await sharp(mask, { raw: { width: W, height: H, channels: 4 } }).blur(2.5).png().toFile(path.join(OUT, "frame-rococo-mask.png"));
  console.log("frame-rococo-mask.png");
}
