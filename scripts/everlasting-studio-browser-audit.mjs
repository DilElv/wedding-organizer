import assert from "node:assert/strict";
import { launchChrome } from "./lib/chrome-audit.mjs";

const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3000";
const browser = await launchChrome();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error));
  await page.setViewport({ width: Number(process.env.AUDIT_WIDTH) || 390, height: 844, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.goto(`${base}/dev/invitation-audit?template=EVERLASTING_ROYAL_GARDEN&snapshot=1`);
  await page.waitForSelector("main button");

  async function click(selector, name, pill = false) {
    const point = await page.evaluate((selector, name, pill) => {
      const target = [...document.querySelectorAll(selector)].find(el => el.textContent.trim() === name || !name);
      if (!target) throw new Error(`Missing ${selector} (${name})`);
      target.scrollIntoView({ block: "center", behavior: "instant" });
      const box = (pill ? target.querySelector(":scope > span[aria-hidden]") ?? target : target).getBoundingClientRect();
      const x = box.x + (pill ? 8 : box.width / 2), y = box.y + box.height / 2;
      const hit = document.elementFromPoint(x, y);
      if (!target.contains(hit)) throw new Error(`Blocked ${selector} (${name}): ${hit?.outerHTML.slice(0, 180)}`);
      return { x, y };
    }, selector, name, pill);
    await page.cdp.send("Input.dispatchMouseEvent", { ...point, type: "mousePressed", button: "left", clickCount: 1 });
    await page.cdp.send("Input.dispatchMouseEvent", { ...point, type: "mouseReleased", button: "left", clickCount: 1 });
  }
  assert.deepEqual(await page.evaluate(() => ({
    pages: document.querySelectorAll("main [data-page]").length,
    overflow: getComputedStyle(document.documentElement).overflowY,
    forms: document.querySelectorAll("main form").length,
  })), { pages: 1, overflow: "hidden", forms: 0 });
  await click("main button", "Open Invitation");
  await page.waitForSelector("main [role=timer]");
  assert.equal(await page.evaluate(() => document.querySelectorAll("main [role=timer] b").length), 4);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY), "visible");
  const links = await page.evaluate(() => [...document.querySelectorAll("main a")].map(a => [a.textContent.trim(), a.getAttribute("href")]));
  assert(links.some(([text, href]) => text === "Buka Google Maps" && href.startsWith("https://www.google.com/maps")));
  assert.deepEqual(links.filter(([text]) => text === "Instagram").map(([, href]) => href).sort(), ["https://www.instagram.com/example_bride/", "https://www.instagram.com/example_groom/"]);
  assert(links.some(([text, href]) => text === "Simpan ke Kalender" && href === "/api/calendar/layout-audit-only"));
  assert.equal(await page.evaluate(() => document.querySelectorAll("main form").length), 2);
  await click("main #rsvp-name");
  await page.cdp.send("Input.insertText", { text: "Tamu Uji" });
  await click("main form button", "Kirim konfirmasi");
  assert(await page.evaluate(() => document.body.textContent.includes("Pratinjau: konfirmasi tidak dikirim.")));
  await click("main #wish-name");
  await page.cdp.send("Input.insertText", { text: "Tamu Uji" });
  await click("main #wish-message");
  await page.cdp.send("Input.insertText", { text: "Semoga berbahagia." });
  await click("main form button", "Kirim ucapan");
  assert(await page.evaluate(() => document.body.textContent.includes("Pratinjau: ucapan tidak dikirim.")));
  await click("main button", "Show Gift Details");
  await page.waitForSelector("main button[aria-expanded=true]", { timeout: 5000 });
  assert(await page.evaluate(() => document.querySelector("button[aria-expanded=true]")?.textContent.includes("Hide Gift Details")));
  await click("main button[aria-label='Perbesar foto kenangan']");
  await page.waitForSelector("dialog[open] img", { timeout: 5000 });
  assert(await page.evaluate(() => Boolean(document.querySelector("dialog[open] img"))));
  await click("dialog[open] button", "Tutup foto");
  const requests = [];
  await page.cdp.send("Fetch.enable", { patterns: [{ urlPattern: "https://www.google.com/maps/search/*" }] });
  page.cdp.on("Fetch.requestPaused", event => {
    requests.push(event.request.url);
    void page.cdp.send("Fetch.fulfillRequest", { requestId: event.requestId, responseCode: 204, body: "" });
  });
  for (const venue of ["akad", "reception", "main"]) {
    const selector = `main a[data-canvas-maps='${venue}']`;
    const href = await page.evaluate(selector => document.querySelector(selector)?.href, selector);
    assert(href?.startsWith("https://www.google.com/maps/search/"));
    const count = requests.length;
    await click(selector, null, true);
    const deadline = Date.now() + 5000;
    while (requests.length === count && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
    assert.equal(requests[count], href, `Clicking the ${venue} pill must start a Maps navigation`);
  }
  assert.deepEqual(errors, []);
  console.log("Everlasting Studio: opening gate, countdown, three direct Maps navigations, links, forms, gift, and gallery passed.");
} finally {
  await browser.close();
}
