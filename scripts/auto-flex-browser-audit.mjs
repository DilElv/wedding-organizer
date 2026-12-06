import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import http from "node:http";
import sharp from "sharp";
import { launchChrome } from "./lib/chrome-audit.mjs";

const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3000";
const output = path.resolve(process.env.AUDIT_OUTPUT || "docs/ref-images/frames/qa");
const themes = (process.env.AUDIT_THEMES || "BLUSH_BLOSSOM,ROMANTIC_01,SUNFLOWER_GRACE,ISLAMIC_NABAWI").split(",");
const widths = [320, 390, 430];
const expected = ["cover", "intro", "quote", "couple", "countdown", "event", "livestream", "gallery", "gift", "finale"];
mkdirSync(output, { recursive: true });
// Warm the development route before Chrome's navigation watchdog starts.
await new Promise((resolve, reject) => {
  const request = http.get(`${base}/dev/invitation-audit?template=${themes[0]}&width=320&stress=1&opening=1`, response => {
    response.resume(); response.once("end", () => response.statusCode === 200 ? resolve() : reject(new Error(`Audit route: HTTP ${response.statusCode}`)));
  });
  request.setTimeout(900000, () => request.destroy(new Error("Audit warmup timed out")));
  request.once("error", reject);
});
const browser = await launchChrome();
const report = [];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
// Development SSR paints the cover before React attaches handlers. Wait for the fiber/props marker.
async function waitForHydration(page, selector = "[data-af-section=cover] button") {
  await page.evaluate(async selector => {
    const deadline = Date.now() + 60000;
    while (Date.now() < deadline) {
      const node = document.querySelector(selector);
      if (node && Object.keys(node).some(key => key.startsWith("__reactProps") || key.startsWith("__reactFiber"))) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`Hydration timeout: ${selector}`);
  }, selector);
}
try {
  for (const theme of themes) for (const photos of ["with", "without"]) for (const width of widths) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    const prefix = `${theme.toLowerCase()}-${photos}-${width}`;
    const url = `${base}/dev/invitation-audit?${new URLSearchParams({ template: theme, photos, width: String(width), stress: "1", opening: "1" })}`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 180000 });
    await page.waitForSelector("[data-autoflex]", { timeout: 120000 });
    await waitForHydration(page);
    await page.evaluate(async () => {
      await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 12000))]);
      document.querySelector("[data-audit-menu]")?.remove();
      // The Next dev indicator is an overlay outside the invitation; keep it out of QA screenshots.
      document.querySelectorAll("nextjs-portal").forEach(node => node.remove());
      const style = document.createElement("style"); style.textContent = "nextjs-portal{display:none!important}"; document.head.append(style);
    });
    await pause(250);
    const cover = await page.$("[data-af-section=cover]");
    await cover.screenshot({ path: path.join(output, `${prefix}-cover.png`) });
    await page.evaluate(() => [...document.querySelectorAll("[data-af-section=cover] button")].find(button => /Buka Undangan/i.test(button.textContent))?.click());
    await page.waitForSelector("[data-af-section=intro]", { timeout: 30000 });
    const sections = await page.evaluate(() => [...document.querySelectorAll("[data-af-section]")].map(section => section.dataset.afSection));
    assert.deepEqual(sections, expected, `${prefix}: ten sections, fixed order`);
    if (width === 390 && theme === "BLUSH_BLOSSOM") {
      await page.evaluate(() => document.querySelector("[data-af-section=intro]")?.scrollIntoView({ block: "start", behavior: "instant" }));
      await pause(200);
      const count = await page.evaluate(() => document.querySelectorAll("[data-af-part=particles] i").length);
      assert.ok(count > 0 && count <= 18, "Blush petals are bounded");
      const other = await browser.newPage();
      await other.activate(); await pause(200);
      const hidden = await page.evaluate(() => ({ hidden: document.hidden, running: document.querySelector('[data-af-part="particles"]')?.dataset.running, activeParallax: document.querySelector('[data-af-part="parallax-gate"]')?.style.getPropertyValue("--af-parallax") }));
      assert.equal(hidden.hidden, true, "Chrome background tab is hidden");
      assert.equal(hidden.running, "false", "Particles pause in a real hidden tab");
      await other.close(); await page.activate();
    }
    // Trigger every reveal and load lazy images before measuring/rendering.
    for (const type of expected) {
      await page.evaluate(type => document.querySelector(`[data-af-section=${type}]`)?.scrollIntoView({ block: "start", behavior: "instant" }), type);
      await pause(120);
    }
    // Instant section jumps can skip IntersectionObserver reveals; screenshots must show final content.
    await page.evaluate(() => { document.querySelectorAll("[data-reveal]").forEach(element => { element.dataset.reveal = "visible"; }); });
    await pause(1000);
    const info = await page.evaluate(() => {
      const root = document.querySelector("[data-autoflex]");
      const outside = [...root.querySelectorAll("*")].filter(element => {
        if (element.closest("svg,dialog") || getComputedStyle(element).position === "absolute" || !element.getClientRects().length) return false;
        const rect = element.getBoundingClientRect();
        return rect.left < -.75 || rect.right > innerWidth + .75;
      }).slice(0, 10).map(element => ({ tag: element.tagName, part: element.dataset.afPart, class: element.className, text: element.textContent?.slice(0, 70) }));
      const absoluteText = [...root.querySelectorAll("*")].filter(element => !element.closest("svg") && [...element.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()) && getComputedStyle(element).position === "absolute").map(element => element.outerHTML.slice(0, 150));
      const maps = root.querySelector("[data-af-maps]");
      const cards = root.querySelector("[data-af-section=event]")?.querySelectorAll("article");
      const signature = type => {
        const section = root.querySelector(`[data-af-section=${type}]`);
        const visit = node => node.tagName.toLowerCase() === "svg" ? "svg" : `${node.tagName.toLowerCase()}(${[...node.children].map(visit).join(",")})`;
        return visit(section);
      };
      return { layout: root.dataset.layout || "compatibility-v1", photos: root.querySelectorAll("img").length, width: document.documentElement.scrollWidth, viewport: innerWidth, outside, absoluteText, mapsAfterCards: !!(maps && cards?.length === 2 && (cards[1].compareDocumentPosition(maps) & Node.DOCUMENT_POSITION_FOLLOWING)), mapsInEvent: maps?.closest("[data-af-section]")?.dataset.afSection, parts: [...root.querySelectorAll("[data-af-part]")].map(element => element.dataset.afPart), signatures: Object.fromEntries(["cover", "intro", "couple", "gallery"].map(type => [type, signature(type)])), lazyGallery: [...root.querySelectorAll("[data-af-part=gallery-grid] img")].every(image => image.loading === "lazy") };
    });
    assert.equal(info.width, width, `${prefix}: document overflow`);
    assert.deepEqual(info.outside, [], `${prefix}: content outside viewport`);
    assert.deepEqual(info.absoluteText, [], `${prefix}: no absolutely positioned text`);
    assert.equal(info.mapsAfterCards, true, `${prefix}: Maps must follow both event cards`);
    assert.equal(info.mapsInEvent, "event");
    assert.equal(info.lazyGallery, true);
    if (photos === "without") assert.equal(info.photos, 0, `${prefix}: no-photo mode contains zero img elements`);
    assert.deepEqual(errors, [], `${prefix}: browser exceptions`);
    if (photos === "with" && info.parts.includes("gallery-grid")) {
      await page.evaluate(() => document.querySelector('[data-af-part="gallery-grid"] button')?.click());
      assert.equal(await page.evaluate(() => document.querySelector("dialog")?.open), true, "Native lightbox opens");
      await page.cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await page.cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await pause(100);
      assert.equal(await page.evaluate(() => document.querySelector("dialog")?.open), false, "Native lightbox closes with Escape");
    }
    // Screenshots may capture areas far below the final scroll position; force those images in now.
    await page.evaluate(async () => {
      const images = [...document.querySelectorAll("img")];
      images.forEach(image => { image.loading = "eager"; });
      await Promise.race([Promise.allSettled(images.map(image => image.decode())), new Promise(resolve => setTimeout(resolve, 8000))]);
    });
    await pause(300);
    for (const type of ["intro", "couple", "gallery"]) {
      const element = await page.$(`[data-af-section=${type}]`);
      await element.screenshot({ path: path.join(output, `${prefix}-${type}.png`) });
    }
    await page.screenshot({ path: path.join(output, `${prefix}-full.png`), fullPage: true });
    if (width === 390) {
      const refs = { BLUSH_BLOSSOM: "blush-blossom", ROMANTIC_01: "romantic-01", SUNFLOWER_GRACE: "sunflower-grace", ISLAMIC_NABAWI: "islamic-nabawi" };
      const overlays = [];
      for (const [index, [type, second]] of [["cover", "02"], ["intro", "13"], ["couple", "20"], ["gallery", "40"]].entries()) {
        const ref = await sharp(`docs/ref-images/frames/${refs[theme]}/${second}s.png`).resize(360, 640).toBuffer();
        const actual = await sharp(path.join(output, `${prefix}-${type}.png`)).resize({ width: 360, height: 640, fit: "contain", background: "#eee" }).toBuffer();
        overlays.push({ input: ref, left: index * 720, top: 0 }, { input: actual, left: index * 720 + 360, top: 0 });
      }
      await sharp({ create: { width: 2880, height: 640, channels: 3, background: "#eee" } }).composite(overlays).png().toFile(path.join(output, `${prefix}-comparison.png`));
    }
    // Reduced motion: also toggle live, then reopen from a fresh document.
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    // Dev-mode React can take a moment to re-render the whole tree; wait for the motion flag instead of a fixed delay.
    await page.evaluate(async () => {
      const deadline = Date.now() + 8000;
      while (Date.now() < deadline) {
        if (document.querySelector("[data-autoflex]")?.dataset.motion === "off") return;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    });
    await pause(200);
    const reduced = await page.evaluate(() => ({ particles: document.querySelectorAll("[data-af-part=particles]").length, transforms: [...document.querySelectorAll("[data-af-part^=parallax]")].map(element => getComputedStyle(element).transform), pending: document.querySelectorAll('[data-reveal="pending"]').length, motion: document.querySelector("[data-autoflex]").dataset.motion }));
    assert.equal(reduced.particles, 0); assert.equal(reduced.pending, 0);
    assert.ok(reduced.transforms.every(transform => transform === "none" || transform === "matrix(1, 0, 0, 1, 0, 0)"));
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForSelector("[data-af-section=cover] button");
    await waitForHydration(page);
    await page.evaluate(() => document.querySelector("[data-af-section=cover] button")?.click());
    await page.waitForSelector("[data-af-section=intro]", { timeout: 15000 });
    const animationCount = await page.evaluate(() => document.querySelector("[data-autoflex]").getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length);
    assert.equal(animationCount, 0, `${prefix}: reduced motion has no running opening/particle/reveal animations`);
    report.push({ theme, photos, width, ...info, reduced, errors });
    writeFileSync(path.join(output, "report.json"), JSON.stringify(report, null, 2));
    console.log(`${prefix}: PASS (${info.layout}, ${info.photos} img, Maps after cards, no overflow, reduced motion)`);
    await page.close();
  }
} finally { await browser.close(); }
