// Process supplied/source PNGs without regenerating artwork or requiring a network.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const dir = new URL("../public/auto-flex/blush/garden/", import.meta.url);
// Each WebP is at most 2× its largest intended display size. Ratios are exact.
const assets = [
  ["floral-arch",600,800], ["garden-gazebo",800,600], ["climbing-roses",300,900],
  ["hanging-branches",1000,400], ["bouquet-mauve",600,600], ["bouquet-ivory",720,600],
  ["silk-ribbon",900,300], ["wax-seal",420,420], ["pressed-flowers",500,700],
  ["pond-garden",960,600], ["garden-border",960,360], ["window-relief",640,800], ["entrance-card",640,800],
];
const animated = new Set(["climbing-roses", "hanging-branches", "bouquet-mauve", "bouquet-ivory", "silk-ribbon", "pressed-flowers", "garden-border"]);

async function pixels(input) {
  const { data, info } = await sharp(input).rotate().toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Remove only near-white pixels connected to the edge, not ivory petals or
  // stationery inside the illustration. Transparent source pixels remain intact.
  const seen = new Uint8Array(info.width * info.height);
  const queue = new Uint32Array(seen.length);
  let head = 0, tail = 0;
  const add = p => {
    if (seen[p]) return;
    seen[p] = 1;
    const i = p*4;
    const low = Math.min(data[i],data[i+1],data[i+2]);
    const high = Math.max(data[i],data[i+1],data[i+2]);
    const neutral = high-low < 18;
    if (data[i+3] > 8 && !(low >= 235 && neutral)) return;
    data[i+3] = 0;
    queue[tail++] = p;
  };
  for (let x = 0; x < info.width; x++) { add(x); add((info.height-1)*info.width+x); }
  for (let y = 0; y < info.height; y++) { add(y*info.width); add((y+1)*info.width-1); }
  while (head < tail) {
    const p = queue[head++], x = p % info.width, y = Math.floor(p/info.width);
    if (x) add(p-1);
    if (x < info.width-1) add(p+1);
    if (y) add(p-info.width);
    if (y < info.height-1) add(p+info.width);
  }
  return { data, info };
}

export async function processGarden() {
  // Fail before writing anything if any source or layered source is missing.
  const sources = new Map();
  for (const [name] of assets) {
    for (const suffix of animated.has(name) ? ["", "-base", "-leaves", "-blooms", "-tips"] : [""]) {
      sources.set(name+suffix, await readFile(new URL(`source/${name}${suffix}.png`, dir)));
    }
  }
  let bytes = 0;
  for (const [name,width,height] of assets) {
    const composite = await pixels(sources.get(name));
    const { data, info } = composite;
    let left = info.width, top = info.height, right = -1, bottom = -1;
    for (let p = 0; p < info.width*info.height; p++) if (data[p*4+3] > 8) {
      const x = p % info.width, y = Math.floor(p/info.width);
      left = Math.min(left,x); top = Math.min(top,y); right = Math.max(right,x); bottom = Math.max(bottom,y);
    }
    if (right < left) throw new Error(`Empty asset: ${name}`);
    left = Math.max(0,left-3); top = Math.max(0,top-3);
    right = Math.min(info.width-1,right+3); bottom = Math.min(info.height-1,bottom+3);
    const box = { left, top, width: right-left+1, height: bottom-top+1 };
    for (const suffix of animated.has(name) ? ["", "-base", "-leaves", "-blooms", "-tips"] : [""]) {
      const layer = suffix ? await pixels(sources.get(name+suffix)) : composite;
      if (layer.info.width !== info.width || layer.info.height !== info.height) throw new Error(`Unaligned layer: ${name}${suffix}`);
      // All motion layers share the composite's trim and fitted canvas; a leaf
      // never jumps because an individual layer was independently auto-cropped.
      const result = await sharp(layer.data, { raw: { width: info.width, height: info.height, channels: 4 } })
        .extract(box).resize(width,height,{ fit:"contain",background:"#00000000",withoutEnlargement:true })
        .modulate({ saturation:1.1 }).linear(1.06,-7.65)
        .sharpen({ sigma:.55,m1:.45,m2:.3 })
        .webp({ quality:84,effort:6,alphaQuality:92 }).toBuffer();
      await writeFile(new URL(`${name}${suffix}.webp`,dir),result);
      bytes += result.length;
    }
    console.log(`Optimized ${name}: ${width}×${height}`);
  }
  console.log(`Delivery collection including articulated layers: ${(bytes/1024/1024).toFixed(2)} MiB`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await processGarden();
