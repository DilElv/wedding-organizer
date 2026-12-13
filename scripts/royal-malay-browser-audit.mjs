import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import path from "node:path";
import sharp from "sharp";
import { launchChrome } from "./lib/chrome-audit.mjs";

// Run after scripts/serve-auto-flex-audit.mjs. No DB, uploads, or guest submissions.
const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3000";
const output = path.resolve(process.env.AUDIT_OUTPUT || "docs/ref-images/frames/qa-royal-malay");
const scenes = ["gate", "welcome", "house", "invitation", "groom", "bride", "date", "schedule", "contact", "location", "rsvp", "gallery", "gift", "closing", "final", "end"];
const sizes = [[390, 844], [320, 568], [430, 932], [844, 390], [1440, 900]];
const report = [];
mkdirSync(output, { recursive: true });
// The first Next dev compilation can take longer than the Chrome CDP timeout.
await new Promise((resolve, reject) => {
  const request = get(`${base}/dev/invitation-audit?template=ROYAL_MALAY_HERITAGE&opening=1`, response => {
    response.resume();
    response.once("end", () => response.statusCode === 200 ? resolve() : reject(Error(`Audit route: HTTP ${response.statusCode}`)));
  });
  request.setTimeout(900000, () => request.destroy(Error("Warmup timed out")));
  request.once("error", reject);
});
const browser = await launchChrome();

async function settle(page, scene) {
  await page.waitForSelector(`main[data-scene=${scene}][data-opening=false]`, { timeout: 30000 });
  await page.evaluate(async () => {
    const root = document.querySelector("main[data-scene]");
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    await frame();
    if (root.dataset.scene === "gallery") {
      const visible = [...root.querySelectorAll('[data-af-part="gallery-grid"] img')].filter(image => image.getBoundingClientRect().top < innerHeight);
      await Promise.all(visible.map(image => image.decode()));
    }
    await Promise.allSettled(root.getAnimations({ subtree: true }).filter(anim => Number.isFinite(anim.effect.getTiming().iterations)).map(anim => anim.finished));
    await frame();
  });
}

async function click(page, selector) {
  const at = await page.evaluate(selector => {
    const target = document.querySelector(selector);
    if (!target || target.disabled) throw new Error(`Missing or disabled: ${selector}`);
    const rect = target.getBoundingClientRect();
    const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
    if (!target.contains(document.elementFromPoint(x, y))) throw new Error(`Obscured: ${selector}`);
    return { x, y };
  }, selector);
  for (const type of ["mousePressed", "mouseReleased"]) await page.cdp.send("Input.dispatchMouseEvent", { ...at, type, button: "left", clickCount: 1 });
}

async function audit(width, height, photos) {
  const page = await browser.newPage();
  const prefix = `${width}-${photos}`;
  const errors = [];
  const frames = [];
  const reduced = width !== 390 || photos === "without";
  const opening = '[data-af-part="gate-cover"] button';
  const next = 'nav [aria-label="Bab berikutnya"]';
  page.on("pageerror", error => errors.push(String(error)));
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  if (reduced) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  const params = new URLSearchParams({ template: "ROYAL_MALAY_HERITAGE", width, photos, stress: width === 390 ? "0" : "1", opening: "1" });
  await page.goto(`${base}/dev/invitation-audit?${params}`, { timeout: 900000 });
  await page.waitForSelector('[data-layout="royal-malay-heritage-v1"]');
  await page.evaluate(async () => {
    const style = document.createElement("style");
    style.textContent = "nextjs-portal,[data-audit-menu]{display:none!important}";
    document.head.append(style);
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll("main img")].map(img => img.decode()));
    const deadline = Date.now() + 240000;
    const button = document.querySelector("main button");
    while (!Object.keys(button).some(k => k.startsWith("__reactProps"))) {
      if (Date.now() > deadline) throw Error("Hydration timeout");
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
  });
  for (const [index, scene] of scenes.entries()) {
    await settle(page, scene);
    const stats = await page.evaluate(() => {
      const root = document.querySelector("main[data-scene]");
      const paper = root.querySelector("section:not([hidden])>div:only-child");
      const nav = root.querySelector("nav");
      return {
        scene: root.dataset.scene, gates: root.dataset.gates,
        width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
        overlap: !!(nav && paper && paper.getBoundingClientRect().bottom > nav.getBoundingClientRect().top + 1),
        overflow: [...root.querySelectorAll("section:not([hidden]),section:not([hidden]) :is(div,p,article,fieldset,h2,h3),nav,button")].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2).map(el => el.className),
        photos: root.querySelectorAll('img[src^="/studio/"]').length,
        motion: root.getAnimations({ subtree: true }).length,
      };
    });
    report.push({ prefix, ...stats });
    writeFileSync(path.join(output, `${prefix}.json`), JSON.stringify(report.filter(row => row.prefix === prefix), null, 2));
    const size = width > height ? 336 : 228;
    const shot = await page.cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90, fromSurface: true });
    const bytes = Buffer.from(shot.data, "base64");
    writeFileSync(path.join(output, `${prefix}-${scene}.jpg`), bytes);
    frames.push({ input: bytes, top: Math.floor(index / 4) * 474, left: index % 4 * (size + 4) });
    if (stats.overflow.length || stats.overlap) console.warn(prefix, scene, stats);
    assert.equal(stats.width, width, `${prefix} ${scene}: horizontal page overflow`);
    assert.equal(stats.height, height, `${prefix} ${scene}: vertical page overflow`);
    assert.equal(stats.gates, ["gate", "end"].includes(scene) ? "closed" : "open");
    if (photos === "without") assert.equal(stats.photos, 0, `${scene}: no guest images`);
    if (reduced) assert.equal(stats.motion, 0, `${scene}: reduced motion`);
    if (scene === "welcome") {
      await click(page, 'nav [aria-haspopup="dialog"]');
      await page.waitForSelector("dialog[open]");
      assert.equal(await page.evaluate(() => document.querySelectorAll("dialog[open] li").length), 15);
      await click(page, '[aria-label="Tutup menu"]');
    }
    if (scene === "date") assert.equal(await page.evaluate(() => document.querySelectorAll('[role="timer"] b').length), 4);
    if (scene === "schedule") assert.equal(await page.evaluate(() => document.querySelectorAll("main article a").length), 2);
    if (scene === "location") {
      await page.evaluate(() => document.querySelector("main details summary").click());
      assert.ok(await page.evaluate(() => document.querySelector('details[open] [data-af-part="map-block"] iframe')?.src.startsWith("https://")));
    }
    if (scene === "rsvp") assert.ok(await page.evaluate(() => document.querySelector("#rsvp-name").matches(":disabled") && document.querySelector("#wish-message").matches(":disabled")));
    if (scene === "gallery" && photos === "with") {
      await page.evaluate(() => document.querySelector('[data-af-part="gallery-grid"] button').click());
      await page.waitForSelector('dialog[open] img');
      await page.evaluate(() => document.querySelector('dialog[open] button').click());
    }
    if (scene === "gift") {
      await page.evaluate(() => document.querySelector("main details summary").click());
      assert.ok(await page.evaluate(() => document.querySelector("main details[open] strong").innerText === "0000000000"));
    }
    if (scene === "end") break;
    await click(page, scene === "gate" ? opening : next);
    if (scene === "gate" && !reduced) {
      await page.waitForSelector('main[data-opening=true]');
      await page.evaluate(async () => {
        const leaf = document.querySelector("[data-leaf=left]");
        const anim = leaf.getAnimations().find(a => a.transitionProperty === "transform");
        if (!anim) throw Error("No gate motion");
        const mid = anim.effect.getComputedTiming().endTime * .48;
        while (anim.playState === "running" && anim.currentTime < mid) await new Promise(resolve => requestAnimationFrame(resolve));
      });
      await page.screenshot({ path: path.join(output, `${prefix}-opening.png`) });
    }
  }
  await click(page, opening);
  await settle(page, "welcome");
  await click(page, 'nav [aria-haspopup="dialog"]');
  await page.evaluate(() => [...document.querySelectorAll('dialog[open] li button')].find(b => b.textContent.includes("Galeri")).click());
  await settle(page, "gallery");
  await click(page, 'nav [aria-label="Bab sebelumnya"]');
  await settle(page, "rsvp");
  const thumb = width > height ? 336 : 228;
  for (const frame of frames) frame.input = await sharp(frame.input).resize(thumb, 470, { fit: "contain", background: "#30211c" }).jpeg().toBuffer();
  await sharp({ create: { width: (thumb + 4) * 4, height: 1896, channels: 3, background: "#180d0b" } }).composite(frames).jpeg({ quality: 90 }).toFile(path.join(output, `${prefix}-sheet.jpg`));
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`${prefix}: 16 stops, gate replay, menu, gallery, RSVP, schedule, maps and gifts checked`);
}

try {
  for (const [width, height] of sizes) {
    if (process.env.AUDIT_WIDTHS && !process.env.AUDIT_WIDTHS.split(",").includes(String(width))) continue;
    for (const photos of (process.env.AUDIT_PHOTOS || "with,without").split(",")) await audit(width, height, photos);
  }
  assert.ok(report.length);
  assert.deepEqual(report.filter(row => row.overflow.length || row.overlap), []);
} finally {
  writeFileSync(path.join(output, "results.json"), JSON.stringify(report, null, 2));
  await browser.close();
}
