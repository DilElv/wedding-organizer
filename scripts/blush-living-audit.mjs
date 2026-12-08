import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";
import { launchChrome } from "./lib/chrome-audit.mjs";

const output = path.resolve("docs/ref-images/frames/blush-living-garden");
mkdirSync(output, { recursive: true });
if (process.env.BLUSH_BEFORE) process.env.BLUSH_REVIEW_BASELINE = "1";
const { server } = await import("./serve-blush-invitation-review.mjs");
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await launchChrome();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", error => errors.push(String(error)));
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto(`${base}/?width=390`);
  await page.waitForSelector("[data-motion=on]", { timeout: 15000 });
  await page.evaluate(async () => {
    await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 5000))]);
    await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
  });
  await pause(2300);
  const diagnostic = await page.evaluate(() => {
    const art = document.querySelector("[data-af-part=blush-cover-art]");
    const cover = document.querySelector("[data-af-section=cover]");
    return { art: art.getBoundingClientRect().toJSON(), cover: cover.getBoundingClientRect().toJSON(), running: art.dataset.running, hidden: document.hidden, animations: art.getAnimations({ subtree: true }).map(animation => ({ state: animation.playState, name: animation.animationName })).slice(0, 6) };
  });
  console.log(JSON.stringify({ diagnostic, errors }, null, 2));
  await (await page.$("[data-af-section=cover]")).screenshot({ path: path.join(output, process.env.BLUSH_BEFORE ? "before-cover.png" : "after-cover.png") });
  if (!process.env.BLUSH_BEFORE) assert.equal(diagnostic.running, "true", "Visible garden actually animates");
  if (process.env.BLUSH_BEFORE) {
    await page.goto(`${base}/?thumb=1&width=390`);
    await page.waitForSelector("svg");
    await page.evaluate(async () => {
      await Promise.all([...document.querySelectorAll("svg image")].map(async node => { const image = new Image(); image.src = node.getAttribute("href"); await image.decode(); }));
    });
    await pause(300);
    await page.screenshot({ path: path.join(output, "before-thumbnail.png") });
  } else {
    const sway = () => page.evaluate(() => {
      const art = document.querySelector("[data-af-part=blush-cover-art]");
      const tip = art.querySelector('[data-blush-layer="tree-left-tips"] img').parentElement;
      return getComputedStyle(tip).transform;
    });
    const first = await sway(); await pause(900);
    assert.notEqual(await sway(), first, "The canopy transform changes over time");
    const report = [];
    const sequence = ["cover", "intro", "quote", "couple", "countdown", "event", "livestream", "gallery", "gift", "finale"];
    for (const width of (process.env.BLUSH_QA_WIDTH ? [Number(process.env.BLUSH_QA_WIDTH)] : [320, 390, 430])) for (const photos of ["without", "with"]) {
      await page.setViewport({ width, height: 844, deviceScaleFactor: 1 });
      await page.goto(`${base}/?width=${width}&photos=${photos}&stress=1&guest=1`);
      await page.waitForSelector("[data-motion=on]", { timeout: 15000 });
      await page.evaluate(() => document.querySelector("[data-af-section=cover] button").click());
      await page.waitForSelector("[data-af-section=intro]", { timeout: 10000 });
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("[data-af-section]")].map(node => node.dataset.afSection)), sequence);
      for (const section of sequence.slice(1)) {
        await page.evaluate(section => document.querySelector(`[data-af-section=${section}]`).scrollIntoView({ behavior: "instant", block: "start" }), section);
        await page.waitForSelector(`[data-af-section=${section}]:not([data-reveal=pending])`, { timeout: 8000 });
        await pause(100);
        const height = await page.evaluate(section => document.querySelector(`[data-af-section=${section}]`).offsetHeight, section);
        for (let offset = 500; offset < height; offset += 500) {
          await page.evaluate((section, offset) => { const element = document.querySelector(`[data-af-section=${section}]`); window.scrollTo({ top: element.getBoundingClientRect().top + scrollY + offset, behavior: "instant" }); }, section, offset);
          await pause(80);
        }
      }
      await pause(1100);
      const metrics = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        viewport: innerWidth,
        hidden: [...document.querySelectorAll('[data-reveal=pending],[data-blush-reveal=pending]')].map(node => ({ part: node.dataset.afPart, section: node.closest('[data-af-section]')?.dataset.afSection, html: node.outerHTML.slice(0, 350), rect: node.getBoundingClientRect().toJSON() })),
        broken: [...document.images].filter(image => image.complete && !image.naturalWidth).map(image => image.src),
        mapAfterCards: Boolean(document.querySelector('[data-af-part=event-cards]').compareDocumentPosition(document.querySelector('[data-af-maps]')) & Node.DOCUMENT_POSITION_FOLLOWING),
      }));
      assert.equal(metrics.width, metrics.viewport, `No overflow: ${width} ${photos}`);
      assert.deepEqual(metrics.hidden, [], `No permanently hidden chapter content: ${width} ${photos}`);
      assert.deepEqual(metrics.broken, [], "No broken art or photos");
      assert.equal(metrics.mapAfterCards, true);
      report.push({ width, photos, ...metrics });
      writeFileSync(path.join(output, `report-${width}-${photos}.json`), JSON.stringify({ width, photos, metrics, errors }, null, 2));
      console.log(`PASS: ${width}px ${photos}, all chapters visible, no overflow or broken images`);
      if (width === 390 && photos === "with") {
        for (const section of ["intro", "couple", "event", "gallery", "gift", "finale"]) {
          await page.evaluate(section => document.querySelector(`[data-af-section=${section}]`).scrollIntoView({ behavior: "instant", block: "start" }), section);
          await pause(300);
          await (await page.$(`[data-af-section=${section}]`)).screenshot({ path: path.join(output, `after-${section}.png`) });
        }
        await page.evaluate(() => document.querySelector('[data-af-part=gallery-grid] button').click());
        assert.equal(await page.evaluate(() => document.querySelector("dialog").open), true, "Gallery lightbox opens");
        await page.cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
        await page.cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
        await pause(100);
        assert.equal(await page.evaluate(() => document.querySelector("dialog").open), false, "Gallery lightbox closes");
      }
    }
    // A real dialog scroll must move parallax, reveal chapters, and grow the vine.
    await page.goto(`${base}/?width=390&dialog=1`);
    await page.waitForSelector("dialog[open] [data-motion=on]");
    await page.evaluate(() => document.querySelector("[data-af-section=cover] button").click());
    await page.waitForSelector("[data-af-section=intro]");
    const parallaxValue = () => page.evaluate(() => document.querySelector('[data-af-part=parallax-gate]').style.getPropertyValue("--af-parallax"));
    await pause(200); const before = await parallaxValue();
    await page.evaluate(() => { document.querySelector("dialog").scrollTop += 120; });
    await pause(200);
    const after = await parallaxValue();
    assert.notEqual(after, before, "Parallax responds to dialog, not just window scroll");
    assert.equal(await page.evaluate(() => window.scrollY), 0, "Preview leaves the background document stationary");
    await page.evaluate(() => document.querySelector("[data-af-section=gallery]").scrollIntoView({ behavior: "instant" }));
    await pause(200);
    const vine = await page.evaluate(() => document.querySelector('[data-af-part=blush-vine-story]').style.getPropertyValue("--story-progress"));
    assert.notEqual(vine, "", "Dialog scrolling updates the story vine");
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.waitForSelector("[data-motion=off]"); await pause(100);
    const reduced = await page.evaluate(() => ({
      pending: document.querySelectorAll('[data-reveal=pending],[data-blush-reveal=pending]').length,
      petals: document.querySelectorAll('[data-af-part=blush-petals]').length,
      running: document.querySelector('[data-autoflex]').getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length,
    }));
    assert.deepEqual(reduced, { pending: 0, petals: 0, running: 0 }, "Reduced motion is clean even mid-preview");
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(`${base}/?width=390&thumb=1`);
    await page.waitForSelector('[data-blush-thumbnail="living-garden-2"]');
    await page.evaluate(async () => {
      await Promise.all([...document.querySelectorAll("svg image")].map(async node => { const image = new Image(); image.src = node.getAttribute("href"); await image.decode(); }));
    });
    await pause(300);
    await (await page.$("svg")).screenshot({ path: path.join(output, "after-thumbnail.png") });

    // Capture a watchable real-browser opening and ten-chapter walkthrough.
    if (process.env.BLUSH_VIDEO === "1") {
      await page.goto(`${base}/?width=390&photos=with`);
      await page.waitForSelector("[data-running=true]");
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); });
      await pause(1600);
      const framesDirectory = path.join(output, "video-frames"); mkdirSync(framesDirectory, { recursive: true });
      const frames = [];
      page.cdp.on("Page.screencastFrame", event => {
        const file = path.join(framesDirectory, `${String(frames.length).padStart(6, "0")}.jpg`);
        writeFileSync(file, Buffer.from(event.data, "base64"));
        frames.push({ file, time: event.metadata.timestamp });
        void page.cdp.send("Page.screencastFrameAck", { sessionId: event.sessionId });
      });
      await page.cdp.send("Page.startScreencast", { format: "jpeg", quality: 82, maxWidth: 390, maxHeight: 844, everyNthFrame: 2 });
      await pause(1800);
      await page.evaluate(() => document.querySelector("[data-af-section=cover] button").click());
      await page.waitForSelector("[data-af-section=intro]"); await pause(1400);
      for (const section of sequence.slice(2)) {
        await page.evaluate(async section => {
          const element = document.querySelector(`[data-af-section=${section}]`);
          const start = scrollY, end = element.getBoundingClientRect().top + start;
          await new Promise(resolve => {
            const begin = performance.now();
            const tick = time => { const p = Math.min(1, (time - begin) / 1000); window.scrollTo({ top: start + (end - start) * (p * p * (3 - 2 * p)), behavior: "instant" }); if (p < 1) requestAnimationFrame(tick); else resolve(); };
            requestAnimationFrame(tick);
          });
        }, section);
        await pause(section === "couple" || section === "gallery" ? 1500 : 1000);
        if (section === "couple" || section === "gallery" || section === "finale") {
          await page.evaluate(section => {
            const element = document.querySelector(`[data-af-section=${section}]`);
            window.scrollTo({ top: element.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: "smooth" });
          }, section);
          await pause(1400);
        }
      }
      await pause(1500); await page.cdp.send("Page.stopScreencast");
      assert.ok(frames.length > 30, "Walkthrough contains actual animation frames");
      const concat = frames.map((frame, index) => `file '${frame.file.replaceAll("\\", "/")}'\nduration ${Math.max(.025, Math.min(2, (frames[index + 1]?.time ?? frame.time + .1) - frame.time)).toFixed(4)}`).join("\n");
      const list = path.join(output, "walkthrough-frames.txt"); writeFileSync(list, concat + `\nfile '${frames.at(-1).file.replaceAll("\\", "/")}'\n`);
      const encoded = spawnSync(ffmpeg, ["-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", "fps=24,scale=390:844", "-c:v", "libx264", "-preset", "fast", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(output, "blush-walkthrough.mp4")], { encoding: "utf8", timeout: 120000 });
      assert.equal(encoded.status, 0, encoded.stderr);
    }
    assert.deepEqual(errors, [], "No browser exceptions");
    writeFileSync(path.join(output, "report.json"), JSON.stringify({ matrix: report, reduced, errors, dialogParallax: { before, after }, vine }, null, 2));
    console.log("PASS: six viewport/photo combinations, live canopy motion, dialog scroll, lightbox, reduced motion, thumbnails and screenshots");
  }
} catch (error) {
  console.error(error);
  console.error("Browser errors:", errors);
  process.exitCode = 1;
} finally {
  await browser.close(); server.close();
  // The audit transport retains target sockets; this one-shot runner owns them.
  process.exit(process.exitCode || 0);
}
