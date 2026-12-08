import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import path from "node:path";

// Existing Next.js dev-tool transport, not an additional dependency.
const require = createRequire(import.meta.url);
const WebSocket = require("next/dist/compiled/ws");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

class Connection {
  constructor(socket) {
    this.socket = socket; this.id = 0; this.pending = new Map(); this.handlers = new Map();
    socket.on("message", raw => {
      const message = JSON.parse(String(raw));
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject, timer } = this.pending.get(message.id); this.pending.delete(message.id); clearTimeout(timer);
        if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
      } else for (const handler of this.handlers.get(message.method) || []) handler(message.params);
    });
    socket.on("close", () => { for (const pending of this.pending.values()) { clearTimeout(pending.timer); pending.reject(new Error("Chrome connection closed")); } this.pending.clear(); });
  }
  static async open(url) {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => { socket.once("open", resolve); socket.once("error", reject); });
    return new Connection(socket);
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 180000);
      this.pending.set(id, { resolve, reject, timer });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, handler) { if (!this.handlers.has(method)) this.handlers.set(method, new Set()); this.handlers.get(method).add(handler); }
  async evaluate(fn, ...args) {
    const result = await this.send("Runtime.evaluate", { expression: `(${fn.toString()})(...${JSON.stringify(args)})`, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
}

export async function launchChrome({ args = [] } = {}) {
  const directory = path.join(process.env.LOCALAPPDATA || process.cwd(), "Temp/opencode/auto-flex-chrome");
  mkdirSync(directory, { recursive: true });
  const profile = mkdtempSync(path.join(directory, "profile-"));
    const child = spawn(process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-extensions", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, ...args, "about:blank"], { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
  const endpoint = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Chrome startup timeout")), 30000);
    child.stderr.on("data", chunk => { const match = String(chunk).match(/DevTools listening on (ws:\/\/\S+)/); if (match) { clearTimeout(timer); resolve(match[1]); } });
    child.once("error", reject);
    child.once("exit", code => reject(new Error(`Chrome exited: ${code}`)));
  });
  const browser = await Connection.open(endpoint);
  return {
    async newPage() {
      const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
      const http = new URL(endpoint); http.protocol = "http:"; http.pathname = "/json/list";
      const targets = await (await fetch(http)).json();
      const target = targets.find(target => target.id === targetId);
       const cdp = await Connection.open(target.webSocketDebuggerUrl);
       await cdp.send("Page.enable"); await cdp.send("Runtime.enable");
       await cdp.send("Page.setLifecycleEventsEnabled", { enabled: true });
       const readyLoaders = new Set();
       cdp.on("Page.lifecycleEvent", event => {
         if (event.name === "DOMContentLoaded" || event.name === "load") readyLoaders.add(event.loaderId);
       });
      return {
        cdp,
        async activate() { await browser.send("Target.activateTarget", { targetId }); },
        on(event, handler) { if (event === "pageerror") cdp.on("Runtime.exceptionThrown", error => handler(error.exceptionDetails?.exception?.description || error.exceptionDetails?.text)); },
        async setViewport({ width, height, deviceScaleFactor }) { await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: false }); },
        async goto(url, { timeout = 180000 } = {}) {
          const result = await cdp.send("Page.navigate", { url });
          if (result.errorText) throw new Error(result.errorText);
          const start = Date.now();
          while (Date.now() - start < timeout) {
            try {
              // Do not mistake the previous document's readyState for the new
              // navigation. A lazy map or remote font need not finish loading.
              if (readyLoaders.has(result.loaderId)) return;
            } catch { /* execution context is replaced during navigation */ }
            await pause(120);
          }
          throw new Error(`Navigation timeout: ${url}`);
        },
        evaluate: (fn, ...args) => cdp.evaluate(fn, ...args),
        async waitForSelector(selector, { timeout = 120000 } = {}) {
          const start = Date.now();
          while (Date.now() - start < timeout) { if (await cdp.evaluate(selector => !!document.querySelector(selector), selector)) return; await pause(100); }
          throw new Error(`Selector timeout: ${selector}`);
        },
        async $(selector) { return { screenshot: async ({ path: filename }) => {
          const clip = await cdp.evaluate(selector => { const element = document.querySelector(selector); const rect = element.getBoundingClientRect(); return { x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height, scale: 1 }; }, selector);
          const result = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true, clip });
          writeFileSync(filename, Buffer.from(result.data, "base64"));
        } }; },
        async screenshot({ path: filename }) {
          const metrics = await cdp.send("Page.getLayoutMetrics");
          const result = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true, clip: { x: 0, y: 0, width: metrics.cssContentSize.width, height: metrics.cssContentSize.height, scale: 1 } });
          writeFileSync(filename, Buffer.from(result.data, "base64"));
        },
        async emulateMediaFeatures(features) { await cdp.send("Emulation.setEmulatedMedia", { features }); },
        async close() { cdp.socket.close(); await browser.send("Target.closeTarget", { targetId }); },
      };
    },
    async close() { await browser.send("Browser.close"); browser.socket.close(); child.kill(); },
  };
}
