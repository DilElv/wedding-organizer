import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import sharp from "sharp";
import { launchChrome } from "./lib/chrome-audit.mjs";

const output = "docs/ref-images/frames/blush-stage5";
mkdirSync(output, { recursive: true });
const phase = process.argv.includes("--before") ? "before" : "after";
if (phase === "after") {
  process.env.BLUSH_REVIEW_STATIC = "1";
  const { server } = await import("./serve-blush-invitation-review.mjs");
  const wrapper = readFileSync("docs/ref-images/frames/blush-stage3/offline-review.html", "utf8");
  writeFileSync(`${output}/after-source.html`, JSON.parse(wrapper.match(/const source=(.*);window\.loadBlushCase=/)[1]));
  server.close();
}
console.log(`Launching ${phase} evidence browser`);
const browser = await launchChrome({ args: ["--disable-gpu"] });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  const page = await browser.newPage();
  console.log("Browser connected");
  await page.activate();
  for (const width of (process.env.BLUSH_QA_WIDTH ? [Number(process.env.BLUSH_QA_WIDTH)] : [390, 430])) {
    if (phase === "before" && existsSync(`${output}/before-${width}-ready.json`)) { console.log(`Retained verified baseline ${width}`); continue; }
    await page.setViewport({ width, height: 844, deviceScaleFactor: 1 });
    const url = `${pathToFileURL(path.resolve(`${output}/${phase}-source.html`)).href}?width=${width}&guest=1`;
    await page.goto(url, { timeout: 20000 });
    console.log(`Navigated ${width}`);
    await page.waitForSelector("[data-af-section=cover] button", { timeout: 20000 });
    console.log(`Mounted ${width}`);
    console.log(JSON.stringify(await page.evaluate(() => ({ hidden: document.hidden, fonts: document.fonts.status, images: [...document.images].map(i => ({ ok: i.complete && i.naturalWidth > 0, src: i.src.slice(0,50) })), motion: document.querySelector('[data-autoflex]')?.dataset.motion }))));
    await page.evaluate(async () => { const deadline=Date.now()+15000; while([...document.images].some(i=>!i.complete||!i.naturalWidth)||!document.fonts.check('48px "Blush Pinyon"')){if(Date.now()>deadline)throw Error('Artwork/font readiness deadline');await new Promise(r=>setTimeout(r,50));} });
    console.log(`Assets ready ${width}`);
    await page.evaluate(async()=>{const deadline=Date.now()+15000;while(document.querySelector('[data-autoflex]').dataset.motion!=='on'||document.querySelector('[data-af-part="blush-cover-art"]').dataset.running!=='true'){if(Date.now()>deadline)throw Error('Visible garden did not activate');await new Promise(r=>setTimeout(r,40));}});
    writeFileSync(`${output}/${phase}-${width}-geometry.json`,JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('[data-af-part="blush-cover-art"], [data-blush-layer], [data-blush-layer] img')].map(n=>({part:n.dataset.blushLayer||n.dataset.afPart||n.tagName,rect:n.getBoundingClientRect().toJSON(),opacity:getComputedStyle(n).opacity,z:getComputedStyle(n).zIndex,transform:getComputedStyle(n).transform,visibility:getComputedStyle(n).visibility,animations:n.getAnimations().map(a=>({name:a.animationName,state:a.playState,time:a.currentTime}))}))),null,2));
    const deadline = Date.now() + 10000;
    while (await page.evaluate(() => document.querySelector("[data-af-section=cover]").getAnimations({ subtree: true }).some(a => Number.isFinite(a.effect.getTiming().iterations) && a.playState === "running"))) {
      if (Date.now() > deadline) throw Error("Entrance did not settle");
      await pause(80);
    }
    const shot = async name => { const { data } = await page.cdp.send("Page.captureScreenshot", { format: "png" }); const bytes = Buffer.from(data, "base64"); writeFileSync(`${output}/${name}.png`, bytes); return bytes; };
    await shot(`${phase}-${width}`);
    console.log(`Saved ${phase} ${width}`);
    writeFileSync(`${output}/${phase}-${width}-ready.json`,JSON.stringify(await page.evaluate(()=>({width:innerWidth,height:innerHeight,hidden:document.hidden,running:document.querySelector('[data-af-part="blush-cover-art"]').dataset.running,finite:document.getAnimations().filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>({state:a.playState,time:a.currentTime})),font:document.fonts.check('48px "Blush Pinyon"')})),null,2));
    if(process.env.BLUSH_QA_COVER_ONLY==='1')continue;
    if (phase === "before") continue;
    const frames = [], timing = [];
    const start = await page.evaluate(() => performance.now());
    for (let i = 0; i < 8; i++) { frames.push(await shot(`ambient-${width}-${i}`)); timing.push({ phase: "ambient", ms: await page.evaluate(() => performance.now()) - start }); await pause(700); }
    await page.evaluate(() => document.querySelector("[data-af-section=cover] button").focus());
    for (const type of ["keyDown", "keyUp"]) await page.cdp.send("Input.dispatchKeyEvent", { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
    const opening = await page.evaluate(() => performance.now());
    for (let i = 0; i < 22; i++) { frames.push(await shot(`opening-${width}-${i}`)); timing.push({ phase: "opening", ms: await page.evaluate(() => performance.now()) - opening }); await pause(80); }
    writeFileSync(`${output}/motion-${width}-timing.json`, JSON.stringify({ viewport: { width, height: 844 }, timing, note: "Real-time CSS animation captures; no timeline seeking" }, null, 2));
    const tiles = [];
    for (let i = 0; i < frames.length; i++) {
      const x = i % 6 * 156, y = Math.floor(i / 6) * 360;
      tiles.push({ input: await sharp(frames[i]).resize(156, 338).png().toBuffer(), left: x, top: y + 22 });
      tiles.push({ input: Buffer.from(`<svg width="156" height="22"><text x="4" y="16" font-size="11">${timing[i].phase} ${(timing[i].ms / 1000).toFixed(2)}s</text></svg>`), left: x, top: y });
    }
    await sharp({ create: { width: 936, height: 1800, channels: 3, background: "#eee8e6" } }).composite(tiles).png().toFile(`${output}/motion-${width}-sequence.png`);
    for (const section of ["intro", "quote", "couple", "countdown", "event", "livestream", "gallery", "gift", "finale"]) {
      await page.evaluate(type => document.querySelector(`[data-af-section=${type}]`).scrollIntoView({ behavior: "instant" }), section);
      await pause(1100);
      await shot(`${phase}-${width}-${section}`);
      if (section === "finale") { await page.evaluate(() => document.querySelector('[data-af-part="closing"]').scrollIntoView({ behavior: "instant" })); await shot(`${phase}-${width}-closing`); }
    }
    const before = readFileSync(`${output}/before-${width}.png`), after = readFileSync(`${output}/after-${width}.png`);
    await sharp({ create: { width: width * 2, height: 844, channels: 3, background: "#fff" } }).composite([{ input: before, left: 0, top: 0 }, { input: after, left: width, top: 0 }]).png().toFile(`${output}/comparison-${width}.png`);
    console.log(`Saved ${phase} evidence ${width}px`);
  }
  await page.close();
} finally { await browser.close(); }
