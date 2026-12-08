import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Public-domain plates only; the reference MP4 is NEVER an input to application art.
const cache = path.join(process.env.LOCALAPPDATA || process.cwd(), "Temp/opencode/blush-cover-sources");
const review = "docs/ref-images/frames/blush-cover-stage1";
const output = "public/auto-flex/blush/cover";
for (const directory of [cache, review, output]) mkdirSync(directory, { recursive: true });

export const sources = [
  { id: "foliacea", url: "https://upload.wikimedia.org/wikipedia/commons/a/a2/Redoute_-_Rosa_centifolia_foliacea.jpg", page: "https://commons.wikimedia.org/wiki/File:Redoute_-_Rosa_centifolia_foliacea.jpg", artist: "Pierre-Joseph Redouté (1759–1840)", date: "1824", license: "Public Domain Mark 1.0 / PD-old-100" },
  { id: "giganteo", page: "https://commons.wikimedia.org/wiki/File:Redoute_-_Rosa_gallica_flore_giganteo.jpg", artist: "Pierre-Joseph Redouté (1759–1840)", date: "1817–1824", license: "Public Domain Mark 1.0 / PD-old-100" },
  { id: "bouquet", url: "https://upload.wikimedia.org/wikipedia/commons/6/6e/Redoute_flowers01.jpg", page: "https://commons.wikimedia.org/wiki/File:Redoute_flowers01.jpg", artist: "Pierre-Joseph Redouté (1759–1840)", date: "before 1840", license: "Public Domain Mark 1.0 / PD-old-100" },
  { id: "inermis", url: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Redoute-rosa_inermis.jpg", page: "https://commons.wikimedia.org/wiki/File:Redoute-rosa_inermis.jpg", artist: "Pierre-Joseph Redouté (1759–1840)", date: "before 1840", license: "PD-Art / PD-old-100" },
  { id: "wild-rose", url: "https://mdl.artvee.com/ft/53573pl.jpg", page: "https://artvee.com/dl/rosa-canina-grandiflora/", artist: "Pierre-Joseph Redouté (1759–1840)", date: "1817–1824", license: "Public domain; personal and commercial reuse permitted on source page" },
  { id: "elms", url: "https://upload.wikimedia.org/wikipedia/commons/5/52/Jacob_George_Strutt_elms.jpg", page: "https://commons.wikimedia.org/wiki/File:Jacob_George_Strutt_elms.jpg", artist: "Jacob George Strutt (1784–1867)", date: "19th century", license: "PD-old-100 / PD-US-expired" },
  { id: "oak", url: "https://www.oldbookillustrations.com/site/assets/high-res/1826/beggars-oak-1600.jpg", page: "https://www.oldbookillustrations.com/illustrations/beggars-oak/", artist: "Jacob George Strutt (1784–1867)", date: "1826", license: "Public domain; illustration reuse unrestricted by Old Book Illustrations terms" },
];

if (process.argv.includes("--download")) {
  for (const source of sources) {
    const selection = process.argv.find(arg => arg.startsWith("--source="))?.slice(9);
    if (selection && !selection.split(",").includes(source.id)) continue;
    const file = path.join(cache, `${source.id}.image`);
    if (existsSync(file)) continue;
    // Resolve Commons originals from their inspected description page, not guessed hashes.
    if (source.id === "giganteo") {
      const html = await (await fetch(source.page)).text();
      const link = html.match(/https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[^"<>?]+Redoute_-_Rosa_gallica_flore_giganteo\.jpg/);
      if (!link) throw new Error("Commons original link not found");
      source.url = link[0];
    }
    const response = await fetch(source.url, { headers: { "User-Agent": "BlushCoverArtworkReview/1.0 (local artwork attribution audit)" } });
    if (!response.ok) throw new Error(`${source.id}: HTTP ${response.status}`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    console.log(`Downloaded ${source.id}`);
  }
  writeFileSync(path.join(cache, "sources.json"), JSON.stringify(sources, null, 2));
}

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const blank = (width = 832, height = 1620) => sharp({ create: { width, height, channels: 4, background: "#00000000" } });
const image = id => path.join(cache, `${id}.image`);

// Pixel operations happen at build time only. Browsers receive compressed alpha WebP.
async function cutout(id, box, { paper = [255, 255, 255], clip, kind = "floral", petalsOnly = false } = {}) {
  const normalized = await sharp(image(id)).resize({ width: 800 }).png().toBuffer();
  const { data, info } = await sharp(normalized).extract(box).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let mask;
  if (clip) mask = await sharp(Buffer.from(`<svg width="${box.width}" height="${box.height}"><path d="${clip}" fill="white"/></svg>`)).blur(.65).ensureAlpha().raw().toBuffer();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const difference = Math.max(Math.abs(r - paper[0]), Math.abs(g - paper[1]), Math.abs(b - paper[2]));
    let alpha = clamp((difference - 12) / 32) * (mask ? mask[i + 3] / 255 : 1);
    const isLeaf = g > r * .98 && g > b * 1.1;
    if (petalsOnly && isLeaf) alpha = 0;
    if (kind === "roseleaf") {
      const shade = 255 - (r * .3 + g * .5 + b * .2);
      data[i] = 238 - shade * .58; data[i + 1] = 207 - shade * .63; data[i + 2] = 207 - shade * .57;
    } else if (kind === "ivory") {
      const shade = (255 - (r * .3 + g * .5 + b * .2)) * .42;
      data[i] = 255 - shade * .65; data[i + 1] = 249 - shade * .7; data[i + 2] = 235 - shade * .65;
    } else if (isLeaf) {
      const shade = 255 - (r * .3 + g * .5 + b * .2);
      data[i] = 218 - shade * .69; data[i + 1] = 229 - shade * .6; data[i + 2] = 192 - shade * .61;
    } else if (r > 140 && g > 100 && b < g * .76 && r > g * 1.08) {
      data[i] = r * .7 + 255 * .3; data[i + 1] = g * .72 + 183 * .28; data[i + 2] = b * .7 + 75 * .3;
    } else {
      // Selective pigment curve: retain near-ivory highlights, deepen folds to rose.
      // This is not a saturation filter on the assembled scene.
      const shade = 255 - (r * .42 + g * .4 + b * .18);
      const pigment = Math.pow(shade / 255, .86) * 255;
      data[i] = 255 - pigment * .43; data[i + 1] = 247 - pigment * 1.03; data[i + 2] = 240 - pigment * .72;
    }
    data[i + 3] = Math.round(alpha * 255);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

async function tintTree(id, box, color, clip) {
  const source = await sharp(image(id)).resize({ width: 800 }).extract(box).greyscale().raw().toBuffer();
  const mask = await sharp(Buffer.from(`<svg width="${box.width}" height="${box.height}"><path d="${clip}" fill="white"/></svg>`)).blur(14).ensureAlpha().raw().toBuffer();
  const pixels = Buffer.alloc(box.width * box.height * 4);
  for (let p = 0; p < source.length; p++) {
    // This retains fine engraved hatching as partial alpha rather than a solid silhouette.
    const ink = clamp((247 - source[p]) / 158);
    const y = Math.floor(p / box.width);
    const fade = clamp((box.height - y) / 135);
    const alpha = Math.pow(ink, 1.03) * mask[p * 4 + 3] / 255 * fade * fade * (3 - 2 * fade);
    // Preserve engraved tonal structure as pigment as well as alpha. Near foliage
    // has a shaded underside instead of one uniform pink transparency.
    pixels[p * 4] = color[0] - ink * 32; pixels[p * 4 + 1] = color[1] - ink * 35; pixels[p * 4 + 2] = color[2] - ink * 23; pixels[p * 4 + 3] = Math.round(alpha * 255);
  }
  return sharp(pixels, { raw: { width: box.width, height: box.height, channels: 4 } }).sharpen({ sigma: .65, m1: .4, m2: 1.2 }).png().toBuffer();
}

async function placement(input, x, y, width, angle = 0, flip = false, opacity = 1) {
  let rendered = sharp(input).resize({ width }).ensureAlpha();
  if (flip) rendered = rendered.flop();
  if (angle) rendered = rendered.rotate(angle, { background: "#00000000" });
  let { data, info } = await rendered.raw().toBuffer({ resolveWithObject: true });
  if (opacity !== 1) for (let i = 3; i < data.length; i += 4) data[i] = Math.round(data[i] * opacity);
  let left = Math.round(x - info.width / 2), top = Math.round(y - info.height / 2);
  const crop = { left: Math.max(0, -left), top: Math.max(0, -top), width: 0, height: 0 };
  crop.width = Math.min(info.width - crop.left, 832 - Math.max(0, left));
  crop.height = Math.min(info.height - crop.top, 1620 - Math.max(0, top));
  if (crop.width <= 0 || crop.height <= 0) throw new Error("Off-canvas art placement");
  const buffer = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).extract(crop).png().toBuffer();
  return { input: buffer, left: Math.max(0, left), top: Math.max(0, top) };
}

async function articulateTrees(tree) {
  const smooth = value => { const t=clamp(value); return t*t*(3-2*t); };
  const {data:canopy,info}=await sharp(tree).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const branches=[];
  for(let group=0;group<4;group++){
    const data=Buffer.from(canopy);
    for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
      const base=smooth((y/info.height-.57)/.22);
      // Partition the visible inner half of the canopy. The outer half sits
      // beyond the scene edge and must not become an empty animated branch.
      const bough=1-smooth((x/info.width-.61)/.1), tips=smooth((x/info.width-.81)/.1);
      const weights=[base,(1-base)*bough,(1-base)*(1-bough-tips),(1-base)*tips];
      const i=(y*info.width+x)*4+3;data[i]=Math.round(data[i]*weights[group]);
    }
    branches.push(await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer());
  }
  for(const [side,x,y,width,angle,flip] of [["left",-10,512,570,-16,false],["right",850,559,594,14,true]]){
    for(let group=0;group<4;group++)await blank().composite([await placement(branches[group],x,y,width,angle,flip,.94)]).webp({quality:93,alphaQuality:100}).toFile(`${output}/tree-${side}-${["base","bough","crown","tips"][group]}.webp`);
    const companion=side==="left"?[[-48,936,450,-8,true,.43],[46,1192,305,-12,false,.24]]:[[884,960,458,4,false,.45],[791,1185,310,17,true,.24]];
    await blank().composite(await Promise.all(companion.map(args=>placement(tree,...args)))).webp({quality:88,alphaQuality:100}).toFile(`${output}/tree-${side}-understory.webp`);
  }
  for(const [side,items] of [["left",[[-8,718,510,-12,false,.28],[101,1130,450,-8,true,.26],[165,1480,440,-7,false,.24]]],["right",[[860,758,570,14,true,.28],[735,1112,430,9,false,.25],[682,1460,425,8,true,.22]]],["horizon",[[335,1390,313,-4,true,.18],[485,1370,325,5,false,.18]]]])await blank().composite(await Promise.all(items.map(args=>placement(tree,...args)))).webp({quality:86,alphaQuality:100}).toFile(`${output}/grove-${side}.webp`);
}

if(process.argv.includes("--branches-only"))await articulateTrees(readFileSync(`${review}/tree.webp`));
if (process.argv.includes("--build")) {
  const rose = await cutout("foliacea", { left: 311, top: 139, width: 320, height: 313 }, { petalsOnly: true, clip: "M88 4Q159-9 210 10L266 24L296 64L318 109L306 158L311 196L280 230L264 273L211 288L158 296L112 313L68 289L29 268L0 230L13 176L0 119L29 66L55 30Z" });
  const shell = await cutout("bouquet", { left: 206, top: 143, width: 341, height: 358 }, { petalsOnly: true, clip: "M77 12Q179-17 239 22L295 67L322 132L331 199L308 263L272 315L213 351L155 346L99 322L49 282L16 231L0 171L20 108L36 52Z" });
  const ivory = await cutout("bouquet", { left: 45, top: 482, width: 392, height: 388 }, { kind: "ivory", clip: "M8 126Q15 56 75 58Q81 16 157 10L224 0Q257 47 262 63Q323 17 366 70Q403 123 358 176Q386 233 345 268L315 271Q332 327 298 365Q225 391 179 354Q125 393 98 358L112 296Q61 300 29 278L0 245Q-10 187 42 168Z" });
  const wild = await cutout("wild-rose", { left: 201, top: 340, width: 178, height: 160 }, { paper: [243, 240, 218], petalsOnly: true, clip: "M1 58Q0 15 50 14Q64-4 91 10Q131-8 150 31Q186 48 169 81Q189 124 143 144Q110 174 79 148Q32 163 20 121Q-7 108 1 58Z" });
  const foliage = await cutout("foliacea", { left: 99, top: 478, width: 605, height: 550 });
  const roseleaf = await cutout("foliacea", { left: 99, top: 478, width: 605, height: 550 }, { kind: "roseleaf" });
  const bud = await cutout("foliacea", { left: 495, top: 28, width: 150, height: 140 });
  const tree = await tintTree("oak", { left: 77, top: 52, width: 671, height: 450 }, [195, 126, 158], "M0 307L20 247L48 224L72 187L111 178L124 143L169 121L214 122L230 67L261 55L270 5L309 0L324 33L356 34L382 64L427 62L443 103L481 113L488 143L532 145L535 182L580 205L587 241L641 253L665 300L640 323L651 369L604 406L540 423L470 450L104 450L51 412L9 398Z");
  for (const [name, buffer] of Object.entries({ rose, shell, ivory, wild, foliage, bud, tree })) await sharp(buffer).webp({ quality: 90, alphaQuality: 100 }).toFile(`${review}/${name}.webp`);

  // Pale distant trees shrink toward the vanishing point; each near tree remains independent.
  const distant = [];
  for (const [x, y, width, angle, flip, opacity] of [
    [-8, 718, 510, -12, false, .22], [860, 758, 570, 14, true, .22],
    [101, 1130, 450, -8, true, .21], [735, 1112, 430, 9, false, .2],
    [165, 1480, 440, -7, false, .19], [682, 1460, 425, 8, true, .17],
    [335, 1390, 313, -4, true, .13], [485, 1370, 325, 5, false, .13],
  ]) distant.push(await placement(tree, x, y, width, angle, flip, opacity));
  await blank().composite(distant).webp({ quality: 85, alphaQuality: 100 }).toFile(`${output}/distant-grove.webp`);
  const leftTrees = await Promise.all([
    placement(tree, -2, 489, 551, -16, false, .48),
    placement(tree, -60, 905, 494, -8, true, .4),
    placement(tree, 46, 1169, 340, -12, false, .19),
  ]);
  const rightTrees = await Promise.all([
    placement(tree, 865, 525, 569, 14, true, .47),
    placement(tree, 893, 933, 484, 4, false, .39),
    placement(tree, 791, 1152, 344, 17, true, .18),
  ]);
  await blank().composite(leftTrees).webp({ quality: 88, alphaQuality: 100 }).toFile(`${output}/trees-left.webp`);
  await blank().composite(rightTrees).webp({ quality: 88, alphaQuality: 100 }).toFile(`${output}/trees-right.webp`);

  await articulateTrees(tree);

  // Four independently composed flower clusters. No mirrored whole-frame image.
  const cluster = async (name, items) => blank().composite(await Promise.all(items.map(([key, ...args]) => placement({ rose, shell, ivory, wild, foliage, roseleaf, bud }[key], ...args)))).webp({ quality: 90, alphaQuality: 100 }).toFile(`${output}/${name}.webp`);
  await cluster("flowers-upper-left", [
    ["roseleaf", 50, 108, 230, 165, false, .68], ["shell", 48, 166, 164, 18, false, .92],
    ["rose", 63, 247, 160, -20, false, .92], ["ivory", 5, 353, 120, 25, false, .82],
  ]);
  await cluster("flowers-upper-right", [
    ["roseleaf", 785, 111, 217, 199, true, .69], ["rose", 787, 160, 182, -18, true, .92],
    ["shell", 776, 245, 161, 36, true, .91], ["ivory", 828, 354, 125, -18, true, .82],
  ]);
  await cluster("flowers-lower-left", [
    ["roseleaf", 84, 1576, 260, -23, false, .79], ["foliage", -5, 1374, 166, 12, true, .68],
    ["rose", -2, 1285, 175, 19, false, .95], ["shell", 17, 1368, 113, -21, true, .85],
    ["ivory", 30, 1501, 169, 30, false, .98], ["wild", 174, 1615, 104, 12, false, .92],
    ["shell", 216, 1651, 149, -25, false, .91],
  ]);
  await cluster("flowers-lower-right", [
    ["roseleaf", 758, 1573, 262, 20, true, .78], ["foliage", 843, 1374, 160, -18, false, .67],
    ["shell", 838, 1293, 183, -25, true, .96], ["rose", 823, 1363, 117, 31, false, .86],
    ["ivory", 809, 1507, 165, -26, true, .97], ["wild", 661, 1605, 108, -22, true, .91],
    ["rose", 621, 1659, 144, 24, true, .9],
  ]);
  // Independent flower tips above the heavier rosettes, with their own stem pivots.
  await cluster("sprigs-upper-left", [["wild",103,73,105,-22,false,1],["wild",132,136,81,22,true,.98],["wild",27,245,106,12,false,1],["bud",184,10,61,-48,true,.8]]);
  await cluster("sprigs-upper-right", [["wild",715,104,108,18,true,1],["wild",687,174,82,-18,false,.98],["wild",786,277,106,-18,true,1],["bud",644,21,69,42,false,.8]]);
  await cluster("sprigs-lower-left", [["foliage",10,1560,185,-15,false,.85],["bud",103,1435,64,-33,false,1],["wild",92,1515,83,-18,false,1]]);
  await cluster("sprigs-lower-right", [["foliage",822,1560,180,18,true,.85],["bud",737,1431,67,29,true,1],["wild",740,1530,82,24,true,1]]);

  // Original joinery: a rear arch, short depth connectors, then the lit front
  // frame. Fixed uprights stay structural; flowers move independently above it.
  const arch = Buffer.from(`<svg width="832" height="1620" viewBox="0 0 832 1620"><defs><linearGradient id="wood"><stop stop-color="#a67980"/><stop offset=".28" stop-color="#ead2ca"/><stop offset=".52" stop-color="#f8e8dc"/><stop offset=".7" stop-color="#cfaaa7"/><stop offset="1" stop-color="#996d79"/></linearGradient></defs><g fill="none" stroke-linejoin="round"><path d="M70 1460V281C70-7 762-7 762 281V1460" stroke="#b69a97" stroke-width="9"/><path d="M42 1500V268C42-52 790-52 790 268V1500" stroke="#906b75" stroke-width="18"/><path d="M42 1500V268C42-52 790-52 790 268V1500" stroke="url(#wood)" stroke-width="14"/><path d="M39 1498V266C39-48 787-48 787 266V1498" stroke="#fff0df" stroke-width="2"/>${[[42,268,70,281],[790,268,762,281],[114,111,136,134],[718,111,696,134],[246,35,259,61],[586,35,573,61],[416,17,416,43]].map(([x,y,a,b])=>`<path d="M${x} ${y}L${a} ${b}" stroke="#b48c91" stroke-width="7"/><path d="M${x} ${y-2}L${a} ${b-2}" stroke="#efdbcd" stroke-width="2"/>`).join("")}<path d="M26 302H59M774 302H807M26 1394H59M774 1394H807" stroke="#af858d" stroke-width="16"/><path d="M26 297H59M774 297H807M26 1389H59M774 1389H807" stroke="#f4dfd3" stroke-width="4"/></g></svg>`);
  await sharp(arch).webp({ quality: 90, alphaQuality: 100 }).toFile(`${output}/branch-arch.webp`);

  // Very light paper pigment: deterministic, no runtime canvas/noise or animation.
  const paper = Buffer.alloc(256 * 256 * 4);
  let seed = 807;
  for (let i = 0; i < paper.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    paper[i] = 174; paper[i + 1] = 139; paper[i + 2] = 147; paper[i + 3] = seed % 10;
  }
  await sharp(paper, { raw: { width: 256, height: 256, channels: 4 } }).webp({ lossless: true }).toFile(`${output}/paper-grain.webp`);
}
if (process.argv.includes("--build") || process.argv.includes("--crop-only") || process.argv.includes("--branches-only")) {
  // Send only occupied texels to the browser. Frames keep their shared scene
  // coordinates/pivots, but transparent full-screen canvases cost no decode or
  // compositing memory. Bounds are generated from the final alpha, not guessed.
  const bounds = existsSync(`${output}/layer-bounds.json`) ? JSON.parse(readFileSync(`${output}/layer-bounds.json`,"utf8")) : {};
  const names = ["grove-horizon", "grove-left", "grove-right", ...["left", "right"].flatMap(side => ["understory", "base", "bough", "crown", "tips"].map(group => `tree-${side}-${group}`)), "branch-arch", ...["flowers", "sprigs"].flatMap(kind => ["upper-left", "upper-right", "lower-left", "lower-right"].map(corner => `${kind}-${corner}`))];
  for (const name of names) {
    const file = `${output}/${name}.webp`;
    const { data, info } = await sharp(readFileSync(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    if(info.width!==832||info.height!==1620){if(bounds[name]?.width!==info.width||bounds[name]?.height!==info.height)throw Error(`Unrecorded crop: ${name}`);continue;}
    let left = info.width, top = info.height, right = 0, bottom = 0;
    for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 1) {
      left = Math.min(left,x); right = Math.max(right,x); top = Math.min(top,y); bottom = Math.max(bottom,y);
    }
    left = Math.max(0,left-2); top = Math.max(0,top-2); right = Math.min(info.width-1,right+2); bottom = Math.min(info.height-1,bottom+2);
    if(right<left||bottom<top)throw Error(`Empty illustration layer: ${name}`);
    const width = right-left+1, height = bottom-top+1;
    const cropped = await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).extract({left,top,width,height}).webp({quality:90,alphaQuality:100}).toBuffer();
    writeFileSync(file,cropped);
    bounds[name] = { left, top, width, height, bottom: 1620-bottom-1 };
    writeFileSync(`${output}/layer-bounds.json`, JSON.stringify(bounds,null,2));
    console.log(`Cropped ${name}: ${width} × ${height}`);
  }
  writeFileSync(`${output}/layer-bounds.json`, JSON.stringify(bounds,null,2));
  const used = sources.filter(source => ["foliacea", "bouquet", "wild-rose", "oak"].includes(source.id));
  writeFileSync(`${output}/sources.json`, JSON.stringify({ created: "2026-12-07", purpose: "Blush Blossom layered garden, stage 4", transformations: "Flower isolation, feathered alpha matting, selective blush pigment curve retaining highlights, sage/ivory recoloring, resizing/rotation, independent rosette and sprig composition. Tree engraving canopy isolated, recolored and composed into independent depth layers. No reference-video pixels are used in these application assets.", sources: used, originalArt: ["branch-arch.webp", "paper-grain.webp"], fonts: [{ family: "Pinyon Script", source: "https://github.com/google/fonts/tree/main/ofl/pinyonscript", license: "SIL Open Font License 1.1; bundled as fonts/OFL.txt" }] }, null, 2));
  console.log("Built articulated canopies, independent groves, structural arch and floral layers; reference pixels excluded.");
}

if (process.argv.includes("--contact")) {
  const tiles = [];
  for (let i = 0; i < sources.length; i++) {
    if (!existsSync(path.join(cache, `${sources[i].id}.image`))) continue;
    const image = await sharp(path.join(cache, `${sources[i].id}.image`)).resize(290, 350, { fit: "contain", background: "#fff" }).png().toBuffer();
    tiles.push({ input: image, left: i % 4 * 300 + 5, top: Math.floor(i / 4) * 380 + 25 });
    const label = Buffer.from(`<svg width="300" height="25"><text x="8" y="18" font-size="16">${sources[i].id}</text></svg>`);
    tiles.push({ input: label, left: i % 4 * 300, top: Math.floor(i / 4) * 380 });
  }
  await sharp({ create: { width: 1200, height: 760, channels: 3, background: "#eee8e6" } }).composite(tiles).png().toFile(`${review}/sources.png`);
}
