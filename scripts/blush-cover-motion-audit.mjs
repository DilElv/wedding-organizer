import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { launchChrome } from "./lib/chrome-audit.mjs";

let reviewServer;
if (process.env.BLUSH_REVIEW_AUTO_START === "1") {
  process.env.BLUSH_REVIEW_PORT = "0";
  ({ server: reviewServer } = await import("./serve-blush-cover-review.mjs"));
}
const base = reviewServer ? `http://127.0.0.1:${reviewServer.address().port}` : process.env.BLUSH_REVIEW_URL || "http://127.0.0.1:4320";
const output = path.resolve("docs/ref-images/frames/blush-cover-stage2");
mkdirSync(output, { recursive: true });
console.log("Blush QA: starting browser");
let browser;
try {
  browser = await launchChrome();
} catch (error) {
  if (reviewServer) await new Promise(resolve => reviewServer.close(resolve));
  throw error;
}
const report = [];

async function settle(page) {
  await page.waitForSelector("[data-blush-layer]");
  await page.evaluate(async () => {
    await Promise.race([
      (async () => {
        await document.fonts.ready;
        const imageDeadline = Date.now() + 45000;
        while ([...document.images].some(image => !image.complete)) {
          if (Date.now() > imageDeadline) throw new Error("Cover images did not load");
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        if ([...document.images].some(image => !image.naturalWidth)) throw new Error("Broken cover artwork");
        // React can replace an animation during hydration; don't await a stale finished promise.
        const deadline = Date.now() + 10000;
        while (document.getAnimations().some(animation => Number.isFinite(animation.effect.getTiming().iterations) && animation.playState !== "finished")) {
          if (Date.now() > deadline) throw new Error("Finite entrance animations did not settle");
          await new Promise(resolve => setTimeout(resolve, 25));
        }
      })(),
      new Promise((_, reject) => setTimeout(() => reject(new Error(`Cover settle timed out: ${JSON.stringify({ hidden: document.hidden, running: document.querySelector('[data-af-part="blush-cover-art"]')?.dataset.running, fonts: document.fonts.status, images: [...document.images].filter(image => !image.complete || !image.naturalWidth).map(image => image.src), animations: document.getAnimations().map(animation => ({ name: animation.animationName, state: animation.playState, time: animation.currentTime, timing: animation.effect.getTiming() })) })}`)), 60000)),
    ]);
  });
}
async function inspect(page) {
  return page.evaluate(() => {
    const cover = document.querySelector("[data-af-section=cover]");
    const button = cover.querySelector("button");
    return {
      width: document.documentElement.scrollWidth,
      layers: cover.querySelectorAll("[data-blush-layer]").length,
      running: cover.querySelector("[data-af-part=blush-cover-art]").dataset.running,
      animations: cover.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length,
      absoluteText: [...cover.querySelectorAll("p,h1,strong,button")].filter(node => getComputedStyle(node).position === "absolute").length,
      buttonVisible: getComputedStyle(button).opacity === "1",
      buttonHeight: button.getBoundingClientRect().height,
      buttonBottom: button.getBoundingClientRect().bottom,
      coverBottom: cover.getBoundingClientRect().bottom,
    };
  });
}

try {
  for (const width of (process.env.BLUSH_QA_WIDTH ? [Number(process.env.BLUSH_QA_WIDTH)] : [320, 390, 430])) for (const stress of (process.env.BLUSH_QA_STRESS === undefined ? [false, true] : [process.env.BLUSH_QA_STRESS === "1"])) {
    console.log(`Blush QA: ${width}px, ${stress ? "long" : "normal"} names`);
    const page = await browser.newPage();
    await page.activate();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.setViewport({ width, height: 810, deviceScaleFactor: 1 });
    await page.goto(`${base}/?width=${width}&stress=${Number(stress)}&guest=1`);
    await settle(page);
    const info = await inspect(page);
    assert.equal(info.width, width, "No horizontal overflow");
    assert.equal(info.layers, 8);
    assert.equal(info.absoluteText, 0);
    assert.equal(info.buttonVisible, true);
    assert.ok(info.buttonHeight >= 44, "Touch target is at least 44px high");
    assert.ok(info.buttonBottom <= info.coverBottom, "Button remains inside flowing cover");
    assert.ok(info.animations > 0, "Ambient flowers animate while visible");
    const cover = await page.$("[data-af-section=cover]");
    await cover.screenshot({ path: path.join(output, `cover-${width}-${stress ? "long" : "normal"}.png`) });

    // Use actual visibility changes, not a synthetic document.hidden value.
    const other = await browser.newPage();
    await other.activate();
    await page.evaluate(async () => {
      const deadline = Date.now() + 5000;
      while (document.querySelector('[data-af-part="blush-cover-art"]').dataset.running !== "false") {
        if (Date.now() > deadline) throw new Error("Cover did not pause in hidden tab");
        await new Promise(resolve => setTimeout(resolve, 20));
      }
    });
    assert.equal(await page.evaluate(() => document.hidden), true);
    assert.equal((await inspect(page)).animations, 0, "Ambient flowers pause in hidden tabs");
    await other.close();
    await page.activate();

    await page.evaluate(() => {
      const button = document.querySelector("[data-af-section=cover] button");
      button.focus();
      button.click();
    });
    await page.waitForSelector('[data-af-section=cover][data-opening="true"]');
    const opening = await page.evaluate(() => {
      const cover = document.querySelector("[data-af-section=cover]");
      // CSS module keyframe names may be minified; identify the actual layer frames instead.
      const exits = [...cover.querySelectorAll("[data-blush-layer]")].flatMap(frame => frame.getAnimations());
      exits.forEach(animation => { animation.pause(); animation.currentTime = animation.effect.getTiming().duration / 2; });
      return { opening: cover.dataset.opening, disabled: cover.querySelector("button").disabled, exits: exits.length };
    });
    assert.equal(opening.opening, "true");
    assert.equal(opening.disabled, true);
    assert.equal(opening.exits, 8, "All eight layers participate in opening");
    await cover.screenshot({ path: path.join(output, `opening-${width}-${stress ? "long" : "normal"}.png`) });
    await page.waitForSelector("[data-review-opened=true]");
    assert.equal((await inspect(page)).animations, 0, "No ambient loop after opening");
    await page.evaluate(() => {
      const cover = document.querySelector("[data-af-section=cover]");
      if (cover.getAnimations({ subtree: true }).length) throw new Error("Cover entrance restarted after opening");
      if (getComputedStyle(cover.querySelector('[data-af-part="cover-copy"]')).opacity !== "1") throw new Error("Cover is unreadable when revisited");
    });
    assert.deepEqual(errors, []);
    report.push({ width, stress, ...info, opening, pass: true });
    writeFileSync(path.join(output, `report-${width}-${stress ? "long" : "normal"}.json`), JSON.stringify(report.at(-1), null, 2));
    await page.close();
  }

  if (process.env.BLUSH_QA_CASE_ONLY !== "1") {
  for (const query of ["motion=none", "duration=0", "speed=2&duration=1.8", "speed=.5&duration=.8"]) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 810, deviceScaleFactor: 1 });
    await page.goto(`${base}/?width=390&${query}`);
    await settle(page);
    const duration = await page.evaluate(async () => {
      document.querySelector("[data-af-section=cover] button").click();
      await new Promise(resolve => setTimeout(resolve, 0));
      return document.querySelector("[data-blush-layer]").getAnimations()[0]?.effect.getTiming().duration || 0;
    });
    const expected = query.startsWith("speed=2") ? 900 : query.startsWith("speed=.5") ? 1600 : 0;
    assert.equal(duration, expected, "Opening follows saved duration/speed, including zero");
    await page.waitForSelector("[data-review-opened=true]");
    report.push({ query, duration, pass: true });
    await page.close();
  }

  const reduced = await browser.newPage();
  await reduced.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await reduced.goto(`${base}/?width=390`);
  await settle(reduced);
  assert.equal((await inspect(reduced)).animations, 0);
  await reduced.evaluate(() => document.querySelector("[data-af-section=cover] button").click());
  await reduced.waitForSelector("[data-review-opened=true]");
  assert.equal((await inspect(reduced)).animations, 0);
  await reduced.close();
  report.push({ reduced: "initial", pass: true });

  const live = await browser.newPage();
  await live.goto(`${base}/?width=390&duration=4`);
  await settle(live);
  await live.evaluate(() => document.querySelector("[data-af-section=cover] button").click());
  await live.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await live.waitForSelector("[data-review-opened=true]");
  assert.equal((await inspect(live)).animations, 0, "Live reduced-motion change cancels opening");
  await live.close();
  report.push({ reduced: "live", pass: true });
  }

  writeFileSync(path.join(output, "report.json"), JSON.stringify(report, null, 2));
  console.log(`PASS: ${report.length} Blush cover motion checks. Evidence: ${output}`);
} finally {
  try { await browser.close(); }
  finally { if (reviewServer) await new Promise(resolve => reviewServer.close(resolve)); }
}
