// Original, offline, replaceable compositions from the project's public-domain
// botanical pigment. No provider, video pixels, rejected candidates or uploads.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const W = 848, H = 1648;
const folder = 'public/auto-flex/blush/reference/local';
await mkdir(folder, { recursive: true });
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const manifestPath = 'public/auto-flex/blush/reference/asset-manifest.json';
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const bounds = JSON.parse(await readFile('public/auto-flex/blush/cover/layer-bounds.json', 'utf8'));
const sources = new Map(), made = new Map();
const blank = (color = '#00000000') => sharp({ create: { width: W, height: H, channels: 4, background: color } });
const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
async function source(file) {
  if (!sources.has(file)) sources.set(file, { bytes: await readFile(file) });
  return sources.get(file).bytes;
}
async function opacity(input, amount) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) data[i] = Math.round(data[i] * amount);
  return sharp(data, { raw: info }).png().toBuffer();
}
async function save(id, input, note) {
  const png = await sharp(input).ensureAlpha().png().toBuffer();
  const webp = await sharp(png).webp({ quality: 92, alphaQuality: 100 }).toBuffer();
  await writeFile(`${folder}/${id}.png`, png);
  await writeFile(`${folder}/${id}.webp`, webp);
  made.set(id, { png, webp, note });
}
async function layer(name, amount = 1) {
  const file = `public/auto-flex/blush/cover/${name}.webp`;
  let input = await source(file);
  const b = bounds[name];
  if (b) input = await blank().composite([{ input, left: b.left, top: b.top }]).extract({ left: 0, top: 0, width: 832, height: 1620 }).resize(W, H).png().toBuffer();
  else input = await sharp(input).resize(W, H).png().toBuffer();
  return amount === 1 ? input : opacity(input, amount);
}
const over = (base, layers) => sharp(base).composite(layers.map(input => ({ input, left: 0, top: 0 }))).png().toBuffer();
const clear = await blank().png().toBuffer();
const ground = await blank('#fef4f7').png().toBuffer();
const distant = await layer('distant-grove', .9);
const middle = await over(clear, [await layer('grove-left', .75), await layer('grove-right', .75), await layer('grove-horizon', .8)]);
await save('garden-base', ground, 'Locked pale garden ground.');
await save('distant-trees', distant, 'Existing licensed tree engraving; pale atmospheric layer.');
await save('middle-trees', middle, 'Three registered local grove layers; no reference pixels.');
await save('canopy-left', await layer('trees-left', .8), 'Existing left tree engraving; not final reference canopy.');
await save('canopy-right', await layer('trees-right', .8), 'Distinct existing right tree arrangement.');

// Preserve the painted tonal detail, suppress the old plate's paper contamination.
const pigment = {};
for (const name of ['rose', 'shell', 'ivory', 'wild', 'foliage', 'bud']) {
  const file = `docs/ref-images/frames/blush-cover-stage1/${name}.webp`;
  const { data, info } = await sharp(await source(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = data.subarray(i, i + 3);
    const shade = 255 - (r * .3 + g * .5 + b * .2);
    if (name === 'foliage') {
      const green = clamp((g - Math.max(r, b) + 10) / 25);
      data[i + 3] *= green;
      data[i] = 229 - shade * .55; data[i + 1] = 232 - shade * .5; data[i + 2] = 216 - shade * .58;
    } else if (name !== 'wild' || !(r > g && b < g * .75)) {
      if (name === 'ivory') {
        data[i] = 251 - shade * .5; data[i + 1] = 248 - shade * .53; data[i + 2] = 237 - shade * .58;
      } else {
        data[i] = 253 - shade * .5; data[i + 1] = 235 - shade * .76; data[i + 2] = 239 - shade * .65;
      }
    }
  }
  pigment[name] = await sharp(data, { raw: info }).png().toBuffer();
}
async function place(input, x, y, width, angle = 0, amount = 1, flip = false) {
  let image = sharp(input).resize({ width: Math.round(width) });
  if (flip) image = image.flop();
  if (angle) image = image.rotate(angle, { background: '#00000000' });
  let bytes = await image.png().toBuffer();
  if (amount !== 1) bytes = await opacity(bytes, amount);
  const m = await sharp(bytes).metadata();
  let left = Math.round(x - m.width / 2), top = Math.round(y - m.height / 2);
  const cropLeft = Math.max(0, -left), cropTop = Math.max(0, -top);
  const widthIn = Math.min(m.width - cropLeft, W - Math.max(0, left)), heightIn = Math.min(m.height - cropTop, H - Math.max(0, top));
  if (widthIn <= 0 || heightIn <= 0) return null;
  bytes = await sharp(bytes).extract({ left: cropLeft, top: cropTop, width: widthIn, height: heightIn }).png().toBuffer();
  return { input: bytes, left: Math.max(0, left), top: Math.max(0, top) };
}
async function arrange(items) {
  const placements = await Promise.all(items.map(([name, ...args]) => place(pigment[name], ...args)));
  return blank().composite(placements.filter(Boolean)).png().toBuffer();
}
// Restrained, asymmetric perimeter composition; central live reading axis is clear.
const upper = [
  ['foliage', 55, 100, 220, 160, .8], ['shell', 42, 105, 175, -20], ['rose', 75, 208, 160, 18],
  ['wild', 99, 44, 102, -12], ['wild', 135, 134, 80, 15], ['wild', 25, 265, 98, 18],
  ['ivory', 0, 332, 118, 20], ['foliage', 794, 113, 212, 190, .8, true],
  ['rose', 802, 105, 174, 24], ['shell', 780, 222, 160, -28], ['wild', 728, 56, 108, 16],
  ['wild', 710, 155, 78, -15], ['wild', 825, 280, 99, -20], ['ivory', 850, 340, 120, -10],
];
const lowerLeft = [
  ['foliage', 74, 1555, 280, -20, .82], ['foliage', 18, 1450, 215, 15, .8],
  ['rose', 8, 1260, 154, 20], ['shell', 26, 1355, 122, -18], ['ivory', 30, 1482, 164, 25],
  ['wild', 104, 1574, 99, -15], ['rose', 182, 1660, 163, -18], ['bud', 90, 1440, 67, -32],
];
const lowerRight = [
  ['foliage', 785, 1567, 290, 22, .8, true], ['foliage', 838, 1450, 200, -15, .8, true],
  ['shell', 848, 1268, 168, -30], ['rose', 830, 1384, 124, 28], ['ivory', 815, 1494, 170, -24],
  ['wild', 735, 1588, 101, 15], ['shell', 666, 1663, 157, 22], ['bud', 756, 1429, 70, 35],
];
// Wood is the existing original local arch, cropped to its top only (no new
// gazebo/uprights or unrelated architectural scene in the active reference).
const arch = await layer('branch-arch', .6);
const { data: archRaw, info: archInfo } = await sharp(arch).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) archRaw[(y * W + x) * 4 + 3] *= 1 - clamp((y - 145) / 100);
const topArch = await over(await sharp(archRaw, { raw: archInfo }).png().toBuffer(), [await arrange(upper)]);
await save('twig-arch', topArch, 'Local top arch plus PD painted flowers; provisional silhouette/material.');
await save('bouquet-left', await arrange(lowerLeft), 'Asymmetric PD painted petal/leaf arrangement.');
await save('bouquet-right', await arrange(lowerRight), 'Different PD painted petal/leaf arrangement.');
const garden = await over(ground, [distant, middle]);
const border = [topArch, made.get('bouquet-left').png, made.get('bouquet-right').png];
await save('opening-master', await over(garden, border), 'Offline licensed-art composite, NOT an accepted Step4 master.');
await save('hero-composite', await over(garden, border), 'Shared light garden family, text is live.');
await save('garden-passage-composite', await over(garden, [made.get('canopy-left').png, made.get('canopy-right').png, ...border]), 'Dense passage alternative, not used on top of registered layers.');
await save('closing-art', await over(garden, border), 'Same original/licensed perimeter as opening; no source photos or branding.');

// Wreath assembled from small painted buds/leaves, not flat vector flowers.
async function wreath(cx, cy, rx, ry) {
  const items = [];
  for (let side = 0; side < 2; side++) for (let i = 0; i < 8; i++) {
    const a = (side ? -65 + i * 20 : 245 - i * 20) * Math.PI / 180;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    items.push(['foliage', x, y, 58, side ? 110 - i * 18 : -110 + i * 18, .9, !!side]);
    items.push([i % 3 ? 'bud' : 'wild', x + (side ? 12 : -12), y, i % 3 ? 34 : 45, side ? 20 : -25, .95]);
  }
  // Bow is not independently fabricated: the small painted bud group closes
  // the bottom. Exact source ribbon/bow remains a disclosed artwork limitation.
  items.push(['wild', cx - 22, cy + ry - 5, 48, -35], ['bud', cx + 20, cy + ry, 39, 28]);
  return arrange(items);
}
await save('quote-wreath', await wreath(424, 934, 199, 186), 'Open painted botanical wreath; exact pink bow remains unavailable.');
await save('interlude-wreath', await wreath(424, 1224, 153, 146), 'Smaller empty-centre wreath; no second monogram.');
await save('profile-sprig-left', await arrange([['foliage', 201, 659, 160, 5, .8], ['ivory', 186, 552, 70, -20], ['bud', 164, 603, 68, -24], ['wild', 187, 690, 54, 20]]), 'Small PD painted capsule sprig, left.');
await save('profile-sprig-right', await arrange([['foliage', 653, 227, 157, -5, .8, true], ['ivory', 664, 94, 67, 22], ['bud', 685, 166, 64, 20], ['wild', 660, 242, 55, -20]]), 'Different right capsule sprig; never mirrors portrait.');
await save('profile-divider', await arrange([['bud', 404, 820, 33, -42], ['bud', 444, 823, 30, 40, .85, true]]), 'Quiet painted divider, provisional bow morphology.');
await save('story-sprigs', await arrange([['foliage', 59, 290, 170, -12, .7], ['bud', 69, 197, 64, -25], ['foliage', 795, 270, 166, 12, .7, true], ['ivory', 783, 201, 68, 25]]), 'Paired restrained story sprigs.');

// Very faint painted pigment on near-white paper (not artificial scanlines).
const paperPattern = await arrange([['rose', 80, 200, 430, -22, .025], ['foliage', 742, 440, 500, 30, .022], ['shell', 480, 1160, 620, 24, .022], ['rose', 60, 1530, 390, -20, .025]]);
const paper = await over(await blank('#f9f6fa').png().toBuffer(), [paperPattern]);
for (const id of ['profile-paper', 'utility-paper', 'story-paper']) await save(id, paper, 'Faint local botanical paper; exact reference contours not available.');
const countdownArt = await sharp(await over(ground, [await opacity(topArch, .55), ...border.slice(1)])).resize(W, 1000, {fit:'fill'}).png().toBuffer();
await save('countdown-panel', await blank('#fef4f7').composite([{input:countdownArt,left:0,top:0}]).png().toBuffer(), 'Pale arched-panel artwork registered within the countdown-specific crop window; live digits stay separate.');
await save('gift-panel', await over(clear, [await opacity(topArch, .3), await opacity(made.get('bouquet-left').png, .3), await opacity(made.get('bouquet-right').png, .3)]), 'Quiet transparent floral perimeter, no financial text.');

// Register the oval artwork inside the existing captured-state crop window.
const ovalW = 812, ovalH = 1401;
const oval = await sharp(made.get('opening-master').png).resize(ovalW, ovalH, { fit: 'fill' }).composite([{ input: Buffer.from(`<svg width="${ovalW}" height="${ovalH}"><rect width="${ovalW}" height="${ovalH}" rx="${ovalW / 2}" ry="${ovalW / 2}" fill="white"/></svg>`), blend: 'dest-in' }]).png().toBuffer();
await save('event-oval', await blank().composite([{ input: oval, left: 18, top: 244 }]).png().toBuffer(), 'Registered oval scene; native painted flowers, transparent outside plate.');

// Original CPU cloth studies have their own generator/provenance and remain
// temporary. This botanical generator must not overwrite their mappings.
const provenance = {
  status: 'temporary-local-licensed-compositions-not-final-reference-art',
  method: 'Sharp raster composition and tonal processing, not AI generation.',
  sources: [...sources].map(([file, { bytes }]) => ({ file, sha256: hash(bytes) })),
  rights: ['public/auto-flex/blush/cover/sources.json', 'docs/blush-asset-credits.md'],
  limitations: ['Reference-specific layered flower/leaf/wood morphology differs.', 'Exact source bow remains unavailable; original raster cloth/accent studies have separate provenance.', 'Legacy tree engraving has a different texture; no final color or artwork acceptance.'],
  assets: [...made].map(([id, item]) => ({ id, pngSha256: hash(item.png), webpSha256: hash(item.webp), dimensions: [W, H], note: item.note })),
};
await writeFile(`${folder}/provenance.json`, JSON.stringify(provenance, null, 2) + '\n');
for (const [id, item] of made) {
  const asset = manifest.assets.find(a => a.id === id);
  if (!asset || asset.status === 'accepted') continue;
  Object.assign(asset, { src: `/auto-flex/blush/reference/local/${id}.webp`, sha256: hash(item.webp), status: 'temporary', reason: item.note, provenance: '/auto-flex/blush/reference/local/provenance.json' });
}
manifest.status = 'interactive-preview-local-licensed-art-not-final';
manifest.cropWindowsReference['countdown-panel'] = [0, 0, 418, 493];
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ temporary: [...made.keys()], missing: manifest.assets.filter(a => a.status === 'missing').map(a => a.id), accepted: 0, providerCalls: 0, finalFidelity: false }, null, 2));
