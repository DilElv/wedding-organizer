// Original, deterministic watercolor studies. No image service or external art.
// Run only when changing the drawings; the invitation serves the finished WebP.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const out = new URL("../public/auto-flex/blush/garden/", import.meta.url);
await mkdir(out, { recursive: true });
const f = n => Number(n.toFixed(2));
const defs = `<defs>
  <radialGradient id="rose" cx="32%" cy="24%" r="80%"><stop stop-color="#fff2ee"/><stop offset=".38" stop-color="#e5a5b7"/><stop offset=".78" stop-color="#b66b89"/><stop offset="1" stop-color="#985571"/></radialGradient>
  <radialGradient id="ivory" cx="30%" cy="20%"><stop stop-color="#fffff5"/><stop offset=".65" stop-color="#f3e2cd"/><stop offset="1" stop-color="#d9bca9"/></radialGradient>
  <radialGradient id="mauve" cx="25%" cy="25%"><stop stop-color="#eee0e7"/><stop offset=".55" stop-color="#be94af"/><stop offset="1" stop-color="#916881"/></radialGradient>
  <linearGradient id="leaf" x2="1" y2=".7"><stop stop-color="#c7cdb2"/><stop offset=".5" stop-color="#96aa8b"/><stop offset="1" stop-color="#738b78"/></linearGradient>
  <linearGradient id="stone"><stop stop-color="#cfb4ab"/><stop offset=".25" stop-color="#fff4e4"/><stop offset=".65" stop-color="#efddcb"/><stop offset="1" stop-color="#bfa49e"/></linearGradient>
  <linearGradient id="silk" x2=".2" y2="1"><stop stop-color="#f6e1e4"/><stop offset=".3" stop-color="#d9adbf"/><stop offset=".55" stop-color="#fae8e9"/><stop offset="1" stop-color="#b67b98"/></linearGradient>
  <radialGradient id="wax" cx="34%" cy="23%"><stop stop-color="#ca8a9e"/><stop offset=".55" stop-color="#a85976"/><stop offset="1" stop-color="#713c57"/></radialGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="#d4ded1" stop-opacity=".65"/><stop offset=".5" stop-color="#bed2c9" stop-opacity=".8"/><stop offset="1" stop-color="#edf0df" stop-opacity=".3"/></linearGradient>
  <filter id="pigment" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="3" seed="18" result="n"/><feComposite in="n" in2="SourceGraphic" operator="in" result="grain"/><feBlend in="SourceGraphic" in2="grain" mode="soft-light"/></filter>
</defs>`;
function leaf(x, y, angle, scale = 1, pale = false) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${angle}) scale(${scale})" opacity="${pale ? .58 : .9}"><path d="M0 0C-27-12-30-40-9-57C11-44 17-18 0 0Z" fill="url(#leaf)"/><path d="M0-2L-8-48M-4-17L-17-25M-7-30L2-39" fill="none" stroke="#718d75" stroke-width=".7" opacity=".55"/></g>`;
}
function rose(x, y, size = 30, color = "rose", turn = 0) {
  let petals = "";
  for (let i = 0; i < 9; i++) {
    const a = i * 137.5;
    const s = 1 - i * .065;
    petals += `<path d="M-3 6C-23 19-37-1-29-18C-25-35 1-32 13-24C35-23 31 2 13 12C7 15 0 11-3 6Z" transform="rotate(${a}) scale(${s})" fill="url(#${color})" stroke="${color === "ivory" ? "#c7a994" : "#a76683"}" stroke-width=".55" opacity=".91"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 35})"><path d="M-37 5C-45-34-2-47 25-28C55 3 24 48-14 36C-39 34-48 15-37 5Z" fill="url(#${color})" opacity=".17"/>${petals}<path d="M-12-3C-10-20 13-17 14-3C18 13-8 19-12 5C-15-6 8-10 7 0C6 8-5 6-2 1" fill="none" stroke="${color === "ivory" ? "#c5a58e" : "#8e506c"}" stroke-width="1.3"/><path d="M-23-14Q-12-29 3-22M10 20Q24 18 26 5" fill="none" stroke="#fff5e9" stroke-width="1.2" opacity=".7"/></g>`;
}
function sprig(x, y, angle = 0, scale = 1, color = "rose") {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="M0 32C-8-25 25-102 5-158M-3-20Q-45-54-51-91M4-54Q47-81 49-117" fill="none" stroke="#809779" stroke-width="2"/>${leaf(-4, -8, -52, .8)}${leaf(1, -42, 60, .7)}${leaf(10, -86, -35, .72)}${leaf(43, -101, 28, .55)}${leaf(-37, -68, -55, .55)}${rose(3, -124, 26, color, -12)}${rose(-38, -68, 18, "ivory", 50)}${rose(29, -51, 21, color, 20)}<g fill="#fff5e9" stroke="#ccaf9b" stroke-width=".5"><circle cx="-18" cy="-139" r="5"/><circle cx="25" cy="-154" r="4"/><circle cx="39" cy="-133" r="5"/></g></g>`;
}
function meadow(w = 700, h = 260) {
  let art = `<path d="M0 ${h}V${h - 45}Q${w * .2} ${h - 125} ${w * .45} ${h - 40}T${w} ${h - 55}V${h}Z" fill="#c5cfb3" opacity=".42"/>`;
  for (let i = 0; i < 33; i++) {
    const x = 5 + i * (w - 10) / 32, y = h - 15 + Math.sin(i * 3) * 9;
    const height = 48 + (i * 37) % (h - 65);
    art += `<path d="M${f(x)} ${f(y)}Q${f(x - 20)} ${f(y - height * .55)} ${f(x + Math.sin(i) * 17)} ${f(y - height)}" fill="none" stroke="${i % 2 ? "#94a482" : "#b4bd9c"}" stroke-width="${i % 3 ? 1.1 : 2}"/>`;
    art += leaf(x, y - height * .3, i % 2 ? 55 : -48, .4 + (i % 3) * .08, i % 4 === 0);
    if (i % 3 === 0) art += rose(f(x), f(y - height), 14 + i % 14, i % 2 ? "ivory" : "rose", i * 7);
    else if (i % 3 === 1) art += `<g fill="#f7e9ed" stroke="#c7a2b5" stroke-width=".5"><ellipse cx="${f(x)}" cy="${f(y - height)}" rx="6" ry="10"/><ellipse cx="${f(x - 5)}" cy="${f(y - height + 4)}" rx="5" ry="8"/></g>`;
  }
  return art;
}
const arch = `<path d="M70 644V273A230 230 0 0 1 530 273V644" fill="none" stroke="url(#stone)" stroke-width="24"/><path d="M78 644V272A222 222 0 0 1 522 272V644M59 644V274A241 241 0 0 1 541 274V644" fill="none" stroke="#bda397" stroke-width="1.5"/><g fill="url(#stone)" stroke="#bea394" stroke-width="1"><path d="M43 633H98V658H43ZM503 633H558V658H503Z"/><path d="M48 319H92V331H48ZM508 319H552V331H508Z"/></g>${sprig(65, 358, -10, 1.3)}${sprig(107, 177, 24, 1.1)}${sprig(410, 95, 90, 1)}${sprig(532, 409, -5, 1.5, "ivory")}${sprig(502, 218, -48, .9)}`;
const drawings = [
  ["floral-arch", 600, 680, arch],
  ["garden-gazebo", 640, 480, `<ellipse cx="320" cy="440" rx="270" ry="26" fill="#a6b99d" opacity=".2"/><path d="M67 393Q154 260 230 356T573 358V437H67Z" fill="#ced6bc" opacity=".36"/><g stroke="#c4aa9c" stroke-width="2" fill="url(#stone)"><path d="M126 206L320 79L514 206Z"/><path d="M155 205L320 104L485 205Z" fill="#f4e4d9"/><path d="M114 205H526V225H114Z"/><path d="M305 78L320 50L335 78Z"/><path d="M164 225H181V411H164ZM459 225H476V411H459ZM249 225H259V411H249ZM381 225H391V411H381Z"/><path d="M140 410H500V424H140ZM121 426H519V440H121Z"/></g><g fill="none" stroke="#ccb8a4" stroke-width="2"><path d="M181 302Q215 264 249 302M259 302Q320 248 381 302M391 302Q425 265 459 302M181 355H459M187 354V405M204 355V405M222 355V405M420 355V405M438 355V405"/></g>${sprig(165, 350, -12, 1.25)}${sprig(465, 295, 18, 1, "ivory")}${sprig(235, 198, 76, .7)}${sprig(410, 207, -78, .65)}${meadow(640, 480).replaceAll('opacity=".42"', 'opacity=".12"')}`],
  ["climbing-roses", 220, 620, `<path d="M81 610C164 475-22 411 94 284S128 73 172 12M87 493Q3 440 17 367M78 334Q172 304 204 222M112 215Q42 139 37 102" fill="none" stroke="#8b9e7c" stroke-width="3"/>${Array.from({ length: 14 }, (_, i) => leaf(75 + Math.sin(i * 1.8) * 42, 590 - i * 40, i % 2 ? 58 : -55, .55 + (i % 3) * .14)).join("")}${sprig(90, 550, -14, 1.2)}${sprig(100, 340, 12, 1.05, "ivory")}${sprig(139, 140, 20, .8)}`],
  ["hanging-branches", 600, 240, `<g transform="translate(0 240) scale(1 -1)">${sprig(62, 220, 24, 1.3, "ivory")}${sprig(208, 265, -22, .95)}${sprig(486, 235, -19, 1.3)}${sprig(591, 275, 28, 1.05, "ivory")}</g><path d="M0 12Q160 92 310 12T600 16" fill="none" stroke="#a6b28d" stroke-width="3"/>`],
  ["bouquet-mauve", 320, 340, `${sprig(155, 297, -25, 1.5, "mauve")}${sprig(185, 287, 25, 1.35)}${sprig(164, 300, 5, 1.3, "ivory")}${rose(117, 177, 44, "mauve", 25)}${rose(206, 194, 38, "rose", 70)}<path d="M130 269Q167 289 199 270L190 300Q165 311 141 296Z" fill="url(#silk)"/><path d="M147 295Q111 312 121 337L147 327L163 339L169 302M181 295L197 337L213 317L235 325Q223 303 193 289" fill="url(#silk)"/>`],
  ["bouquet-ivory", 360, 300, `${sprig(170, 256, -47, 1.2, "ivory")}${sprig(188, 257, 42, 1.3, "ivory")}${sprig(176, 271, -2, 1.2, "mauve")}${rose(126, 186, 45, "ivory", 30)}${rose(216, 173, 39, "ivory", -30)}${rose(181, 122, 30)}<path d="M145 244Q173 255 207 240L196 271Q174 280 154 266Z" fill="url(#silk)"/>`],
  ["silk-ribbon", 600, 220, `<path d="M291 107C214 129 166 41 71 77L20 113L77 107L83 138C155 101 219 154 294 123M310 104C388 129 431 34 535 76L583 108L526 106L516 136C443 98 389 159 307 123" fill="url(#silk)" stroke="#bd8ba5" stroke-width="1"/><path d="M292 113C216 64 217 7 265 35Q303 48 302 104C311 46 359 12 377 45C395 79 347 113 310 119Z" fill="url(#silk)" stroke="#bb8ca4" stroke-width="1.3"/><path d="M287 120Q244 161 253 204L277 184L296 206Q278 157 303 127M309 125Q315 176 361 203L356 177L384 177Q335 153 318 116" fill="url(#silk)"/><path d="M291 104Q304 96 317 108L314 127Q300 137 288 123Z" fill="url(#silk)"/><path d="M228 52Q260 61 288 105M368 47Q343 57 316 106M80 85Q165 63 222 114" fill="none" stroke="#fff2ec" stroke-width="2" opacity=".7"/>`],
  ["wax-seal", 200, 200, `<path d="M99 13C115 6 127 20 140 22C164 22 171 45 178 60C196 78 180 93 187 110C194 132 169 143 165 158C158 181 136 174 121 185C104 197 89 180 73 185C49 192 43 166 26 160C9 153 17 131 10 116C1 96 18 83 15 66C10 44 34 39 44 24C57 7 80 21 99 13Z" fill="url(#wax)"/><circle cx="100" cy="101" r="66" fill="none" stroke="#e2a6b4" stroke-width="2" opacity=".6"/><circle cx="100" cy="101" r="61" fill="none" stroke="#773b58" stroke-width="2" opacity=".65"/><path d="M51 138Q37 107 55 74M146 72Q165 104 150 137" fill="none" stroke="#f5c6ca" stroke-width="1.6" opacity=".5"/>`],
  ["pressed-flowers", 300, 420, `<g opacity=".82">${sprig(138, 391, -19, 1.75, "mauve")}${sprig(170, 376, 24, 1.2, "ivory")}${leaf(139, 337, 61, 1.35)}${leaf(118, 365, -57, 1.05)}<path d="M127 355L184 349L180 371L124 379Z" fill="#eee0bf" opacity=".7"/></g>`],
  ["pond-garden", 640, 400, `<path d="M10 302Q58 190 181 244Q305 189 448 239Q576 195 630 293Q600 386 325 382Q87 389 10 302Z" fill="#cbd3b8" opacity=".55"/><path d="M47 303Q105 244 212 274Q343 218 464 278Q547 248 597 307Q552 363 320 362Q105 368 47 303Z" fill="url(#water)"/><g fill="none" stroke="#f9f8e7" stroke-width="2" opacity=".8"><path d="M97 310Q208 285 270 304M355 291Q467 277 532 305M206 340Q337 316 460 338"/></g>${sprig(68, 319, -13, 1.3, "ivory")}${sprig(587, 308, 11, 1.45)}${leaf(176, 329, 75, .65)}${leaf(510, 337, -75, .8)}<path d="M154 321Q166 302 184 319Q170 335 154 321" fill="#9fae90"/><path d="M165 319Q174 298 181 317Q192 302 192 321Z" fill="#f1c9d4"/>`],
  ["garden-border", 700, 260, meadow()],
  ["window-relief", 600, 750, `<path d="M65 718V290A235 235 0 0 1 535 290V718" fill="none" stroke="url(#stone)" stroke-width="33"/><path d="M86 715V290A214 214 0 0 1 514 290V715M42 717V289A258 258 0 0 1 558 289V717" fill="none" stroke="#c3a59a" stroke-width="2"/><path d="M35 709H565V737H35Z" fill="url(#stone)" stroke="#bca395"/><g fill="none" stroke="#d8b9ad" stroke-width="2"><path d="M112 192Q147 114 232 92M367 92Q451 115 487 192M62 387Q97 397 65 420M535 385Q503 397 535 420"/><path d="M274 68Q300 35 326 68Q302 93 274 68Z"/></g>${rose(299, 66, 18, "ivory")}${leaf(268, 77, -60, .43)}${leaf(332, 77, 65, .43)}${rose(65, 404, 13, "ivory")}${rose(535, 404, 13, "ivory")}`],
];
for (const [name, width, height, content] of drawings) {
  if (process.argv[2] && !new RegExp(process.argv[2]).test(name)) continue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${defs}<g filter="url(#pigment)">${content}</g></svg>`;
  await writeFile(new URL(`${name}.svg`, out), svg);
  const buffer = await sharp(Buffer.from(svg)).webp({ quality: 84, effort: 6 }).toBuffer();
  await writeFile(new URL(`${name}.webp`, out), buffer);
  console.log(`${name}: ${Math.round(buffer.length / 1024)} KB`);
}
