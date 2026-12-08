import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { launchChrome } from "./lib/chrome-audit.mjs";

// No server lifecycle, database, API, deployment, or customer data involved.
process.env.BLUSH_REVIEW_STATIC = "1";
await import("./serve-blush-invitation-review.mjs");
const output = path.resolve("docs/ref-images/frames/blush-stage3");
const file = pathToFileURL(path.join(output, "offline-review.html")).href;
const flow = ["cover", "intro", "quote", "couple", "countdown", "event", "livestream", "gallery", "gift", "finale"];

async function mountCase({ width, stress, photos, extra = "" }) {
  const frame = document.getElementById("review");
  const previousDocument = frame.contentDocument;
  window.loadBlushCase(width, stress, photos, extra);
  const deadline = performance.now() + 30000;
  while (frame.contentDocument === previousDocument || !frame.contentDocument?.querySelector("[data-af-section=cover] button")) {
    if (performance.now() > deadline) throw new Error("Offline case did not mount");
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
  const doc = frame.contentDocument;
  const style = doc.createElement("style");
  style.textContent = "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}";
  doc.head.append(style);
  await doc.fonts.ready;
}

async function inspectCase({ width, photos, extra = "" }) {
  const frame = document.getElementById("review"), doc = frame.contentDocument, win = frame.contentWindow;
  const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
  const until = async (test, label) => {
    const deadline = performance.now() + 30000;
    while (!test()) {
      if (performance.now() > deadline) throw new Error(`Offline QA timeout: ${label}`);
      await tick();
    }
  };
  await until(() => [...doc.images].every(image => image.complete && image.naturalWidth > 0), "cover images");
  await until(() => doc.querySelector("[data-autoflex]").dataset.motion === (extra.includes("motion=none") || extra.includes("reduced") ? "off" : "on"), "motion state");
  const cover = doc.querySelector("[data-af-section=cover]"), button = cover.querySelector("button");
  await until(() => !cover.getAnimations({ subtree: true }).some(animation => Number.isFinite(animation.effect.getTiming().iterations) && animation.playState === "running"), "entrance");
  const result = { viewport: win.innerWidth, coverWidth: cover.getBoundingClientRect().width, coverHeight: cover.offsetHeight, layers: cover.querySelectorAll("[data-blush-layer]").length, buttonHeight: button.offsetHeight, buttonBottom: button.getBoundingClientRect().bottom, sections: [], errors: [] };
  win.addEventListener("error", event => result.errors.push(event.message));
  // The caller sends a real Enter key after focusing, rather than faking a key event.
  button.scrollIntoView({ block: "center", behavior: "instant" });
  button.focus();
  window.__blushOfflineResult = result;
  return { focused: doc.activeElement === button, width, photos };
}

async function inspectOpened() {
  const frame = document.getElementById("review"), doc = frame.contentDocument, win = frame.contentWindow;
  const result = window.__blushOfflineResult;
  const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
  const until = async (test, label) => {
    const deadline = performance.now() + 30000;
    while (!test()) {
      if (performance.now() > deadline) throw new Error(`Offline QA timeout: ${label}`);
      await tick();
    }
  };
  await until(() => doc.querySelector("[data-af-section=intro]"), "opening");
  result.landing = { focus: doc.activeElement?.dataset.afSection, top: doc.querySelector("[data-af-section=intro]").getBoundingClientRect().top, coverAnimations: doc.querySelector("[data-af-section=cover]").getAnimations({ subtree: true }).length };
  result.order = [...doc.querySelectorAll("[data-af-section]")].map(section => section.dataset.afSection);
  for (const section of doc.querySelectorAll("[data-af-section]:not([data-af-section=cover])")) {
    const start = section.getBoundingClientRect().top + win.scrollY;
    for (let position = start; position < start + section.offsetHeight; position += win.innerHeight * .65) {
      win.scrollTo({ top: position, behavior: "instant" }); await tick(); await tick();
    }
    section.scrollIntoView({ block: "start", behavior: "instant" });
    await until(() => section.dataset.reveal !== "pending" && !section.querySelector('[data-reveal="pending"]'), `reveal ${section.dataset.afSection}`);
    await Promise.all([...section.querySelectorAll("img")].map(image => image.decode()));
    await until(() => !section.getAnimations({ subtree: true }).some(animation => Number.isFinite(animation.effect.getTiming().iterations) && animation.playState === "running"), "finite animations");
    const outside = [...section.querySelectorAll("*")].filter(node => {
      if (node.closest("svg,dialog") || !node.getClientRects().length || win.getComputedStyle(node).position === "absolute") return false;
      const rect = node.getBoundingClientRect();
      return rect.left < -.75 || rect.right > win.innerWidth + .75;
    }).map(node => ({ tag: node.tagName, text: node.textContent.slice(0, 60) }));
    result.sections.push({ type: section.dataset.afSection, height: section.offsetHeight, width: doc.documentElement.scrollWidth, opacity: win.getComputedStyle(section).opacity, outside });
  }
  result.pending = doc.querySelectorAll('[data-reveal="pending"]').length;
  result.photoCount = doc.querySelectorAll('[data-af-section]:not([data-af-section=cover]) img').length;
  result.photosLoaded = [...doc.images].every(image => image.complete && image.naturalWidth > 0);
  result.preview = doc.querySelector('[data-af-part="rsvp-wishes"]').textContent.includes("Pratinjau tidak mengirim data tamu");
  const gallery = doc.querySelector('[data-af-part="gallery-grid"] button');
  if (gallery) {
    gallery.click(); await until(() => doc.querySelector("dialog").open, "gallery open");
    result.galleryOpened = true;
    doc.querySelector("dialog button").click();
    await until(() => !doc.querySelector("dialog").open, "gallery close");
    result.galleryClosed = true;
  }
  doc.querySelector("[data-af-section=cover]").scrollIntoView({ behavior: "instant" });
  result.revisitedOpacity = win.getComputedStyle(doc.querySelector('[data-af-part="cover-copy"]')).opacity;
  return result;
}

const browser = await launchChrome();
const results = [];
try {
  const page = await browser.newPage();
  await page.activate();
  await page.setViewport({ width: 1000, height: 1050, deviceScaleFactor: 1 });
  try { await page.goto(file); }
  catch (error) {
    // ERR_ABORTED can arrive after a completed initial navigation. Inspect, never replay a click.
    if (!(await page.evaluate(() => !!document.getElementById("review")))) throw error;
  }
  await page.waitForSelector("#review");
  const cases = [];
  for (const width of [390, 430]) for (const stress of [false, true]) for (const photos of ["without", "with"]) cases.push({ width, stress, photos });
  cases.push({ width: 320, stress: true, photos: "without" });
  cases.push({ width: 390, stress: true, photos: "without", extra: "motion=none" }, { width: 430, stress: true, photos: "without", extra: "duration=0" });
  for (const item of cases) {
    const prefix = `${item.width}-${item.stress ? "long" : "normal"}-${item.photos}${item.extra ? `-${item.extra.replace("=", "-")}` : ""}`;
    const saved = path.join(output, `${prefix}-offline-report.json`);
    if (existsSync(saved) && JSON.parse(readFileSync(saved, "utf8")).pass) { results.push(JSON.parse(readFileSync(saved, "utf8"))); console.log(`Retained PASS: ${prefix}`); continue; }
    console.log(`Offline Blush QA: ${prefix}`);
    await page.evaluate(mountCase, item);
    await page.evaluate(inspectCase, item);
    for (const type of ["keyDown", "keyUp"]) await page.cdp.send("Input.dispatchKeyEvent", { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 });
    const info = await page.evaluate(inspectOpened);
    const result = { ...item, ...info, harness: "offline-actual-client-shell", pass: false };
    writeFileSync(saved, JSON.stringify(result, null, 2));
    assert.equal(info.viewport, item.width);
    assert.equal(info.coverWidth, item.width);
    assert.equal(info.layers, 8);
    assert.ok(info.buttonHeight >= 44 && info.buttonBottom <= info.coverHeight);
    assert.deepEqual(info.order, flow);
    assert.equal(info.landing.focus, "intro");
    assert.ok(Math.abs(info.landing.top) <= 1);
    assert.equal(info.landing.coverAnimations, 0);
    assert.equal(info.pending, 0);
    assert.equal(info.photosLoaded, true);
    assert.equal(info.preview, true);
    assert.equal(info.photoCount, item.photos === "with" ? 7 : 0);
    assert.equal(info.revisitedOpacity, "1");
    for (const section of info.sections) { assert.equal(section.width, item.width); assert.equal(section.opacity, "1"); assert.deepEqual(section.outside, [], section.type); }
    assert.deepEqual(info.errors, []);
    const tiles = [];
    for (const [index, type] of flow.entries()) {
      const clip = await page.evaluate(type => {
        const frame = document.getElementById("review");
        frame.contentDocument.querySelector(`[data-af-section=${type}]`).scrollIntoView({ block: "start", behavior: "instant" });
        const rect = frame.getBoundingClientRect();
        return { x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height, scale: 1 };
      }, type);
      const capture = await page.cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip });
      const bytes = Buffer.from(capture.data, "base64");
      writeFileSync(path.join(output, `${prefix}-${type}-viewport.png`), bytes);
      tiles.push({ input: await sharp(bytes).resize({ width: 195, height: 405, fit: "contain", background: "#eee8e6" }).png().toBuffer(), left: index % 5 * 195, top: Math.floor(index / 5) * 430 + 25 });
      tiles.push({ input: Buffer.from(`<svg width="195" height="25"><text x="8" y="18" font-size="13">${item.width}px · ${type}</text></svg>`), left: index % 5 * 195, top: Math.floor(index / 5) * 430 });
    }
    await sharp({ create: { width: 975, height: 860, channels: 3, background: "#eee8e6" } }).composite(tiles).png().toFile(path.join(output, `${prefix}-contact.png`));
    result.pass = true;
    results.push(result);
    writeFileSync(saved, JSON.stringify(result, null, 2));
    writeFileSync(path.join(output, "offline-report.json"), JSON.stringify(results, null, 2));
    console.log(`PASS: ${prefix}, keyboard opening, focus, ten sections, natural reveals, no overflow`);
  }
  console.log(`PASS: ${results.length} offline full-shell cases. Next SSR/hydration is not covered.`);
  await page.close();
} finally { await browser.close(); }
