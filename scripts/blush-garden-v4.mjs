// Offline composition of public-domain botanical pigment and original joinery.
// This is NOT AI-generated art. See docs/blush-asset-credits.md for provenance.
// Rebuild sources: node scripts/blush-garden-v4.mjs
// Optimize existing/replacement PNGs only: node scripts/process-blush-garden.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { processGarden } from "./process-blush-garden.mjs";

const source = new URL("../public/auto-flex/blush/garden/source/", import.meta.url);
const motifsDir = new URL("motifs/", source);
await mkdir(motifsDir, { recursive: true });
const clamp = value => Math.max(0, Math.min(1, value));
const n = value => Number(value.toFixed(2));

// Hand-selected masks exclude the plate paper, inscriptions and other flowers.
async function motif(file, box, outline, tone) {
  const normalized = await sharp(await readFile(new URL(`originals/${file}`, source))).resize({ width: 1000 }).toBuffer();
  const { data, info } = await sharp(normalized).extract(box).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = await sharp(Buffer.from(`<svg width="${box.width}" height="${box.height}"><path d="${outline}" fill="white"/></svg>`)).blur(.65).ensureAlpha().raw().toBuffer();
  const colors = {
    rose: [[255, 239, 232], [221, 137, 164], [129, 51, 88]],
    mauve: [[248, 235, 242], [183, 128, 163], [105, 61, 105]],
    ivory: [[255, 252, 238], [235, 212, 177], [174, 139, 105]],
    leaf: [[219, 229, 197], [142, 165, 123], [72, 102, 76]],
  }[tone];
  for (let p = 0; p < data.length; p += 4) {
    const r = data[p], g = data[p + 1], b = data[p + 2];
    // The scanned cream paper is not pure white. Use botanical pigment
    // separation instead of white-keying it; faint paper stains stay transparent
    // while fine red petal folds and green leaf veins retain graduated alpha.
    const redPigment = clamp((r-g-27)/31) * clamp((r-b-49)/57);
    const greenPigment = clamp((g-r-15)/32) * clamp((g-b-27)/43);
    const alpha = (tone === "leaf" ? greenPigment : redPigment) * mask[p + 3] / 255;
    const light = (r * .3 + g * .5 + b * .2) / 255;
    const shade = clamp((.86 - light) / .65);
    const segment = shade < .52 ? 0 : 1;
    const blend = segment ? (shade - .52) / .48 : shade / .52;
    for (let c = 0; c < 3; c++) data[p + c] = Math.round(colors[segment][c] * (1 - blend) + colors[segment + 1][c] * blend);
    data[p + 3] = Math.round(alpha * 255);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

const gallicaBox = { left: 178, top: 148, width: 590, height: 525 };
const gallicaMask = "M175 7Q236-17 302 20L367 13Q453 28 481 90L535 119L576 205L581 289L543 336L531 397L474 418L444 479L369 470L331 515L243 495L181 510L140 466L70 454L45 402L4 358L13 299L0 243L48 198L45 135L88 96L101 45Z";
const inermisBox = { left: 282, top: 370, width: 356, height: 337 };
const inermisMask = "M112 0L167 20L209 8L238 42L283 29L302 69L350 65L345 120L355 176L323 212L296 270L244 296L183 334L133 313L96 314L61 279L26 254L22 206L0 160L19 111L39 75L81 61Z";
const motifs = {};
for (const tone of ["rose", "mauve", "ivory"]) {
  motifs[tone] = await motif("redoute-gallica.jpg", gallicaBox, gallicaMask, tone);
  motifs[`${tone}-cup`] = await motif("redoute-inermis.jpg", inermisBox, inermisMask, tone);
}
motifs.leaf = await motif("redoute-inermis.jpg", { left: 600, top: 106, width: 194, height: 151 }, "M4 139Q27 52 72 28Q124 1 191 1L172 35L167 67L130 107L90 123L37 148Z", "leaf");
for (const [name, buffer] of Object.entries(motifs)) await writeFile(new URL(`${name}.png`, motifsDir), buffer);
const image = key => `data:image/png;base64,${motifs[key].toString("base64")}`;

const defs = `<defs>
  <linearGradient id="stone"><stop stop-color="#b69a8e"/><stop offset=".22" stop-color="#fff6e5"/><stop offset=".48" stop-color="#e5cfba"/><stop offset=".72" stop-color="#fff9ec"/><stop offset="1" stop-color="#b79588"/></linearGradient>
  <linearGradient id="silk" x2=".18" y2="1"><stop stop-color="#f9e5e7"/><stop offset=".28" stop-color="#d29aaf"/><stop offset=".52" stop-color="#fff0eb"/><stop offset=".78" stop-color="#b77492"/><stop offset="1" stop-color="#eed0d9"/></linearGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="#9cb7a9" stop-opacity=".8"/><stop offset=".5" stop-color="#c8dbd3"/><stop offset="1" stop-color="#edf0dc" stop-opacity=".45"/></linearGradient>
  <radialGradient id="wax" cx="32%" cy="22%"><stop stop-color="#edb8c1"/><stop offset=".48" stop-color="#b96a85"/><stop offset="1" stop-color="#773b59"/></radialGradient>
  <radialGradient id="paper" cx="35%" cy="20%"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#eee0ce"/></radialGradient>
  <filter id="wash" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="2" seed="11" result="grain"/><feComposite in="grain" in2="SourceAlpha" operator="in" result="pigment"/><feBlend in="SourceGraphic" in2="pigment" mode="soft-light"/></filter>
  <filter id="shadow" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

function leaf(x, y, angle, size = 1) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${angle})"><image class="part-leaves" href="${image("leaf")}" x="${n(-18*size)}" y="${n(-59*size)}" width="${n(65*size)}" height="${n(51*size)}" transform="rotate(-38)"/></g>`;
}
function bloom(x, y, radius = 28, tone = "rose", angle = 0) {
  const cup = Math.round(x + y) % 3 === 0;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${angle})"><image class="part-${radius < 23 ? "tips" : "blooms"}" href="${image(`${tone}${cup ? "-cup" : ""}`)}" x="${n(-radius*1.22)}" y="${n(-radius*1.13)}" width="${n(radius*2.44)}" height="${n(radius*2.26)}"/></g>`;
}
function sprig(x, y, scale = 1, turn = 0, tone = "rose", flip = false) {
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale} ${flip ? -scale : scale})"><path d="M0 8C-13-46 17-94 7-154M-4-20Q-43-48-50-83M5-57Q39-79 47-112" fill="none" stroke="#7b8d70" stroke-width="2.2" stroke-linecap="round"/>${leaf(-3,-10,-48,.85)}${leaf(2,-40,57,.72)}${leaf(9,-80,-31,.7)}${leaf(41,-96,24,.6)}${leaf(-37,-61,-53,.62)}${bloom(8,-119,31,tone,12)}${bloom(-35,-70,22,"ivory",-14)}${bloom(31,-49,24,tone,20)}</g>`;
}
function ribbon(cx, cy, scale = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})" stroke="#bd8399" stroke-width="1.5" stroke-linejoin="round"><g class="part-tips"><path d="M-9 4C-70 16-102-17-154-28L-180-5L-130-9L-128 18C-83-3-51 27-8 18Z" fill="url(#silk)"/><path d="M10 3C70 16 102-19 154-30L181-7L130-10L128 19C83-2 51 27 8 17Z" fill="url(#silk)"/><path d="M-8 17Q-38 49-23 91L-2 66L18 91Q13 45 5 15M11 16Q29 50 62 78L61 49L92 51Q47 27 14 10" fill="url(#silk)"/></g><g class="part-leaves"><path d="M-5 1C-45-28-41-77-16-64Q5-55 3-2C8-53 45-78 57-48C69-21 31-2 9 12Z" fill="url(#silk)"/><path d="M-134-21Q-76-33-24-1M121-23Q68-31 20-2" fill="none" stroke="#fff7ee" stroke-width="2.5" opacity=".8"/></g><path d="M-8 1Q0-8 13 1L11 19Q1 27-10 17Z" fill="url(#silk)"/></g>`;
}
function meadow(width, height) {
  let art = `<path d="M0 ${height}V${height-48}Q${width*.18} ${height-115} ${width*.39} ${height-45}T${width} ${height-60}V${height}Z" fill="#a9b89a" opacity=".45"/>`;
  for (let i = 0; i < 27; i++) {
    const x = 16 + i * (width - 32) / 26, y = height - 16 + Math.sin(i * 3.2) * 6;
    const h = 50 + (i * 41) % Math.max(80, height - 82);
    art += `<path d="M${n(x)} ${n(y)}Q${n(x-18)} ${n(y-h*.56)} ${n(x+Math.sin(i)*13)} ${n(y-h)}" fill="none" stroke="${i%2 ? "#80936f" : "#a5b28d"}" stroke-width="1.5"/>${leaf(x,y-h*.34,i%2?52:-48,.52+i%3*.09)}`;
    if (i % 2 === 0) art += bloom(x+Math.sin(i)*13,y-h,19+i%13,i%3?"rose":"ivory",i*9);
  }
  return art;
}
function frame(width, height, thickness = 25) {
  const x1 = width * .15, x2 = width * .85, top = height * .09, base = height * .93, rx = width * .35, ry = height * .32;
  return `<path d="M${n(x1)} ${n(base)}V${n(top+ry)}A${n(rx)} ${n(ry)} 0 0 1 ${n(x2)} ${n(top+ry)}V${n(base)}" fill="none" stroke="url(#stone)" stroke-width="${thickness}"/><path d="M${n(x1-12)} ${n(base)}V${n(top+ry)}A${n(rx+12)} ${n(ry+10)} 0 0 1 ${n(x2+12)} ${n(top+ry)}V${n(base)}" fill="none" stroke="#bda295" stroke-width="1.5"/><path d="M${n(x1-26)} ${n(base)}H${n(x1+24)}V${n(base+18)}H${n(x1-26)}ZM${n(x2-24)} ${n(base)}H${n(x2+26)}V${n(base+18)}H${n(x2-24)}Z" fill="url(#stone)" stroke="#bea394"/>`;
}

function compositions() {
  const art = [];
  art.push(["floral-arch",600,800,`${frame(600,800,26)}${[[91,720,1.2,-12,"rose"],[96,485,1,-8,"ivory"],[111,285,.95,35,"mauve"],[221,131,.76,78,"rose"],[401,157,.85,-70,"ivory"],[501,305,1,12,"rose"],[502,551,1.2,18,"mauve"],[501,755,.92,-9,"ivory"]].map(args=>sprig(...args)).join("")}`]);
  art.push(["garden-gazebo",800,600,`<ellipse cx="400" cy="553" rx="330" ry="22" fill="#67505a" opacity=".12" filter="url(#shadow)"/><path d="M80 497Q145 403 243 443T400 420Q538 379 722 493V547H80Z" fill="#aebd9c" opacity=".45"/><path d="M146 229L400 65L654 229Z" fill="url(#stone)" stroke="#b99f95" stroke-width="3"/><path d="M183 219L400 87L617 219Z" fill="#f9eee0" opacity=".8"/><path d="M115 228H685V250H115Z" fill="url(#stone)" stroke="#b99f95" stroke-width="2"/><path d="M177 251H203V500H177ZM294 251H316V500H294ZM484 251H506V500H484ZM598 251H624V500H598Z" fill="url(#stone)" stroke="#b89f91" stroke-width="1.5"/><path d="M148 498H652V521H148Z" fill="url(#stone)" stroke="#b89f91" stroke-width="2"/><g fill="none" stroke="#c2a994" stroke-width="2"><path d="M203 325Q250 260 294 325M316 325Q400 243 484 325M506 325Q550 262 598 325M203 391H598M224 390V490M250 390V490M275 390V490M526 390V490M551 390V490M577 390V490"/></g>${sprig(175,480,1.05,-15,"rose")}${sprig(612,447,1,18,"ivory",true)}${sprig(282,237,.7,63,"mauve")}${sprig(508,250,.72,-60,"rose",true)}${meadow(800,600)}`]);
  art.push(["climbing-roses",300,900,`<path d="M83 882C191 759 31 658 123 554S75 386 182 275Q270 180 191 39M91 720Q13 653 26 574M124 554Q228 513 257 423M156 356Q66 287 79 208" fill="none" stroke="#71896f" stroke-width="4"/>${Array.from({length:19},(_,i)=>leaf(95+Math.sin(i*1.75)*63,850-i*40,i%2?55:-53,.82+i%4*.12)).join("")}${[[104,778,43,"rose"],[64,654,34,"ivory"],[155,570,39,"mauve"],[95,470,32,"rose"],[224,419,40,"ivory"],[128,333,39,"mauve"],[195,243,43,"rose"],[96,180,30,"ivory"],[205,99,34,"rose"]].map(args=>bloom(...args)).join("")}`]);
  art.push(["hanging-branches",1000,400,`<path d="M4 35Q173 121 345 53T691 64T996 42" fill="none" stroke="#74886e" stroke-width="6"/>${Array.from({length:8},(_,i)=>{const x=28+i*132,len=120+(i*73)%205;return `<path d="M${x} 58Q${x-24} 117 ${x+12} ${len}" fill="none" stroke="#7c906f" stroke-width="2.5"/>${Array.from({length:5},(_,j)=>leaf(x-12+j*8,90+j*len/6,j%2?55:-52,.7+j%2*.14)).join("")}${bloom(x-9,len-10,24+i%3*3,i%2?"rose":"ivory")}${i%2?bloom(x+20,len-60,19,"mauve"):""}`}).join("")}`]);
  const bouquet = ivory => `<path d="M189 241Q242 352 286 481M248 241Q292 374 300 486M309 238Q330 364 315 485M361 227Q356 365 326 480" fill="none" stroke="#768b70" stroke-width="4"/>${Array.from({length:17},(_,i)=>leaf(164+(i*37)%220,230+(i*43)%174,i%2?52:-50,1+i%3*.15)).join("")}${[[199,225,62],[299,182,57],[137,155,45],[240,109,53],[350,118,47],[191,72,40],[315,59,39]].map(([x,y,r],i)=>bloom(x,y,r,ivory?(i===3?"rose":"ivory"):["mauve","rose","ivory"][i%3],i*17)).join("")}<path d="M198 282Q276 318 365 270L350 320Q277 360 212 323Z" fill="url(#silk)" stroke="#bd859a" stroke-width="2"/><g class="part-tips"><path d="M214 319Q164 371 190 429L233 394L269 438L280 340M348 311Q393 359 414 410L366 393L340 432L319 337" fill="url(#silk)" stroke="#bd859a" stroke-width="1.5"/></g>`;
  art.push(["bouquet-mauve",600,600,`<g transform="translate(25 25)">${bouquet(false)}</g>`]);
  art.push(["bouquet-ivory",720,600,`<g transform="translate(68 25) rotate(-9 300 300)">${bouquet(true)}</g>`]);
  art.push(["silk-ribbon",900,300,ribbon(450,126,1.78)]);
  art.push(["wax-seal",420,420,`<ellipse cx="210" cy="230" rx="158" ry="158" fill="#66434e" opacity=".15" filter="url(#shadow)"/><path d="M208 27C235 19 253 40 277 42C307 39 328 63 332 91C356 111 348 142 362 166C374 193 352 218 364 242C369 272 341 289 334 315C325 345 295 347 271 361C245 378 222 357 197 365C166 373 151 347 128 337C100 325 105 293 88 272C69 248 85 220 74 195C62 165 84 142 84 116C83 84 111 74 128 53C147 29 179 42 208 27Z" fill="url(#wax)"/><circle cx="210" cy="201" r="112" fill="none" stroke="#f4c9ce" stroke-width="4" opacity=".65"/><circle cx="210" cy="201" r="101" fill="none" stroke="#703a54" stroke-width="3" opacity=".6"/><g fill="none" stroke="#f4bec8" stroke-width="3" opacity=".6"><path d="M146 253Q124 203 152 159M270 154Q296 205 272 253M165 256L157 231M156 229L141 222M260 256L270 230M270 229L287 223"/></g>`]);
  art.push(["pressed-flowers",500,700,`<path d="M110 673Q200 492 206 126M219 672Q261 487 347 197M301 676Q304 500 145 253M382 675Q368 482 421 337" fill="none" stroke="#87977d" stroke-width="3"/>${Array.from({length:14},(_,i)=>leaf(130+(i*59)%270,570-(i*37)%382,i%2?50:-48,.65+i%3*.12)).join("")}${[[205,126,38,"mauve"],[347,197,36,"rose"],[145,253,30,"ivory"],[421,337,33,"mauve"],[181,405,27,"rose"],[286,462,25,"ivory"],[365,544,23,"rose"]].map((args,i)=>bloom(...args,i*9)).join("")}`]);
  art.push(["pond-garden",960,600,`<path d="M28 402Q93 229 281 294Q461 202 628 284Q821 208 933 390Q914 541 486 549Q112 550 28 402Z" fill="#aebc9a" opacity=".55"/><path d="M88 395Q177 307 325 348Q490 280 638 345Q810 300 879 405Q811 503 480 509Q166 518 88 395Z" fill="url(#water)"/><g fill="none" stroke="#fffdf1" stroke-width="3" opacity=".82"><path d="M167 407Q306 354 414 391M498 366Q666 337 774 389M281 454Q476 418 646 454M553 478Q671 460 738 477"/></g>${sprig(109,405,1.12,-13,"ivory")}${sprig(843,402,1.2,14,"rose",true)}${[205,290,697,760].map(x=>leaf(x,460,35,1.25)).join("")}${bloom(480,465,23,"rose")}`]);
  art.push(["garden-border",960,360,meadow(960,360)]);
  art.push(["window-relief",640,800,`${frame(640,800,34)}<path d="M69 250Q113 129 218 92M422 91Q528 132 571 250M68 440Q105 433 82 475M571 437Q536 432 557 478" fill="none" stroke="#d5b5a9" stroke-width="2"/>${bloom(319,84,27,"ivory")}${leaf(282,115,-55,.7)}${leaf(358,115,55,.7)}${bloom(78,453,23,"rose")}${bloom(563,453,23,"mauve")}`]);
  art.push(["entrance-card",640,800,`<rect x="65" y="43" width="510" height="710" rx="5" fill="#58434a" opacity=".15" filter="url(#shadow)"/><rect x="54" y="29" width="510" height="710" rx="4" fill="url(#paper)" stroke="#d2bca9" stroke-width="2"/><rect x="72" y="47" width="474" height="674" rx="2" fill="none" stroke="#d8c6b4"/><path d="M133 168Q320 66 497 170" fill="none" stroke="#9daa8a" stroke-width="2"/>${sprig(197,203,.68,-48,"rose")}${sprig(423,207,.67,48,"mauve",true)}${bloom(320,108,35,"ivory")}${ribbon(320,653,.72)}<circle cx="320" cy="681" r="35" fill="url(#wax)"/><circle cx="320" cy="681" r="26" fill="none" stroke="#e4b0bd" stroke-width="2"/>`]);
  return art;
}

const animated = new Set(["climbing-roses", "hanging-branches", "bouquet-mauve", "bouquet-ivory", "silk-ribbon", "pressed-flowers", "garden-border"]);
for (const [name, width, height, content] of compositions()) {
  const render = async (layer = "") => {
    const selectors = layer === "base" ? "#art .part-leaves,#art .part-blooms,#art .part-tips{visibility:hidden}"
      : layer ? `#art *{visibility:hidden}#art .part-${layer},#art .part-${layer} *{visibility:visible}` : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width*2}" height="${height*2}" viewBox="0 0 ${width} ${height}">${defs}<style>${selectors}</style><g id="art" filter="url(#wash)">${content}</g></svg>`;
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}${layer ? `-${layer}` : ""}.png`, source)));
  };
  await render();
  if (animated.has(name)) for (const layer of ["base", "leaves", "blooms", "tips"]) await render(layer);
  console.log(`Composed ${name}`);
}
await processGarden();
