import http from "node:http";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "tailwindcss";
import loadConfig from "tailwindcss/loadConfig.js";

// Local fallback when Next dev startup is unstable. Uses the actual invitation
// shell/layout/hooks/CSS, not a copy of the opening timer or section markup.
// Public forms are unreachable in preview; fail closed if accidentally rendered.
const root = process.cwd();
const offline = process.env.BLUSH_REVIEW_STATIC === "1";
const mime = { ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".ttf": "font/ttf" };
const asset = url => `data:${mime[path.extname(url)]};base64,${readFileSync(path.join(root, "public", url)).toString("base64")}`;
const assetPaths = readdirSync("public/auto-flex/blush/cover").filter(name => name.endsWith(".webp")).map(name => `/auto-flex/blush/cover/${name}`);
const assets = offline ? Object.fromEntries(assetPaths.map(url => [url, asset(url)])) : {};
const result = await build({
  stdin: { resolveDir: root, loader: "tsx", contents: `
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {AutoFlexInvitation} from './components/invitation/auto-flex/invitation';
    import {autoFlexOptions} from './components/invitation/auto-flex/catalog';
    import {auditEvent} from './scripts/fixtures/invitation';
    const params=new URLSearchParams(window.__BLUSH_QA_QUERY??location.search);
    const stress=params.get('stress')==='1';
    const event=auditEvent('BLUSH_BLOSSOM',stress);
    if(!stress){event.brideName='Nadia';event.groomName='Faris';}
    event.eventDate='2027-12-12T01:00:00.000Z';
    const localPhotos=${JSON.stringify(offline ? Object.fromEntries(["pasangan-taman", "pasangan-modern", "dekorasi", "bunga"].map(name => [`/studio/scenes/${name}.webp`, asset(`/studio/scenes/${name}.webp`)])) : {})};
    for(const key of ['coverImage','groomPhoto','bridePhoto'])event[key]=localPhotos[event[key]]||event[key];
    event.galleryImages=event.galleryImages.map(url=>localPhotos[url]||url);
    const speed=Number(params.get('speed'));
    const duration=Number(params.get('duration'));
    event.design={...event.design,
      // Fully offline artifacts use explicit fallback fonts; the local script stays real.
      ...(${offline}?{fonts:{display:'Georgia',body:'Georgia',script:'Blush Pinyon'}}:{}),
      motion:params.get('motion')==='none'?'none':event.design.motion,
      motionSpeed:params.has('speed')&&Number.isFinite(speed)?Math.max(.5,Math.min(2,speed)):event.design.motionSpeed,
      openingDuration:params.has('duration')&&Number.isFinite(duration)?Math.max(0,Math.min(10,duration)):event.design.openingDuration,
      autoFlex:{...autoFlexOptions(),photoMode:params.get('photos')==='with'?'with':'without'}
    };
    const element=document.getElementById('root');
    element.style.width=Math.max(280,Math.min(704,Number(params.get('width'))||390))+'px';
    createRoot(element).render(<AutoFlexInvitation event={event} preview initiallyOpen={params.get('opened')==='1'} guestName={params.get('guest')==='1'?'Bapak Muhammad Abdurrahman dan Keluarga Besar':undefined}/>);
  ` },
  bundle: true, write: false, outdir: "review", jsx: "automatic", minify: true, external: ["/auto-flex/*"],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "no-public-form-actions", setup(build) {
    build.onResolve({ filter: /(?:^|\/)(?:rsvp-panel|wishes-panel)$/ }, args => ({ path: args.path, namespace: "preview-guard" }));
    build.onLoad({ filter: /.*/, namespace: "preview-guard" }, () => ({ contents: `export function RsvpPanel(){throw new Error('Public RSVP is disabled in local QA')} export function WishesPanel(){throw new Error('Public wishes are disabled in local QA')}`, loader: "js" }));
    if (offline) build.onLoad({ filter: /themes[\\/]blush[\\/]cover\.tsx$/ }, args => ({
      // Relocate only image URLs for an offline artifact; all component logic stays intact.
      contents: readFileSync(args.path, "utf8").replace('src={`/auto-flex/blush/cover/${name}.webp`}', 'src={window.__BLUSH_QA_ASSETS[`/auto-flex/blush/cover/${name}.webp`]}'),
      loader: "tsx", resolveDir: path.dirname(args.path),
    }));
  } }],
});
const js = result.outputFiles.find(file => file.path.endsWith(".js")).contents;
const css = result.outputFiles.find(file => file.path.endsWith(".css")).text;
const globals = await postcss([tailwind({ ...loadConfig(path.join(root, "tailwind.config.ts")), content: [] })])
  .process(readFileSync(path.join(root, "app/globals.css"), "utf8"), { from: path.join(root, "app/globals.css") });
const html = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Blush — local full-shell QA</title><link rel="stylesheet" href="/review.css"><style>body{margin:0;background:#eee8e6}#root{max-width:100%;margin:auto}</style><main id="root" data-blush-review="standalone-full-shell"></main><script src="/review.js"></script></html>`;
if (offline) {
  const cssText = (globals.css + "\n" + css).replace(/url\((["']?)(\/auto-flex\/[^)'"\s]+)\1\)/g, (_, quote, url) => `url("${asset(url)}")`);
  const source = html.replace('<link rel="stylesheet" href="/review.css">', () => `<style>${cssText}</style>`).replace('<script src="/review.js"></script>', () => `<script>window.__BLUSH_QA_ASSETS=${JSON.stringify(assets)};</script><script>${Buffer.from(js).toString().replace(/<\/script/gi, "<\\/script")}</script>`);
  const file = path.resolve("docs/ref-images/frames/blush-stage3/offline-review.html");
  mkdirSync(path.dirname(file), { recursive: true });
  const wrapper = `<!doctype html><html lang="id"><meta charset="utf-8"><title>Blush — offline QA 390/430</title><style>body{margin:0;padding:12px;background:#eee8e6;font:14px Arial}header{margin-bottom:12px}button{padding:8px;margin:4px}iframe{display:block;border:0;background:#fff;margin-top:12px}</style><header><strong>LOCAL QA — synthetic data, preview only</strong><div id="controls"></div></header><iframe title="Undangan lokal" id="review" width="390" height="810"></iframe><script>const source=${JSON.stringify(source).replace(/<\/script/gi, "<\\/script")};window.loadBlushCase=(width,stress=true,photos='without',extra='')=>{const frame=document.getElementById('review');frame.width=width;frame.srcdoc=source.replace('<main id="root"','<script>window.__BLUSH_QA_QUERY='+JSON.stringify('width='+width+'&stress='+Number(stress)+'&guest=1&photos='+photos+'&'+extra)+';<\\/script><main id="root"');};for(const width of [390,430])for(const stress of [false,true])for(const photos of ['without','with']){const button=document.createElement('button');button.textContent=width+' · '+(stress?'panjang':'biasa')+' · '+photos;button.onclick=()=>loadBlushCase(width,stress,photos);document.getElementById('controls').append(button);}loadBlushCase(390,true);</script></html>`;
  writeFileSync(file, wrapper);
  console.log(`Offline full-shell QA artifact: ${file}`);
}
export const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (url.pathname === "/" || url.pathname === "/dev/blush-cover-review") { response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return response.end(html); }
  if (url.pathname === "/review.js" || url.pathname === "/review.css") { response.writeHead(200, { "Content-Type": url.pathname.endsWith(".js") ? "text/javascript" : "text/css" }); return response.end(url.pathname.endsWith(".js") ? js : globals.css + "\n" + css); }
  const base = path.resolve(root, "public");
  const file = path.resolve(base, decodeURIComponent(url.pathname.slice(1)));
  if (!file.startsWith(base + path.sep) || !/\.(webp|png|svg|ttf)$/.test(file) || !existsSync(file)) { response.writeHead(404); return response.end(); }
  const types = { ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".ttf": "font/ttf" };
  response.writeHead(200, { "Content-Type": types[path.extname(file)], "Cache-Control": "no-store" });
  response.end(readFileSync(file));
});
if (!offline) await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(Number(process.env.BLUSH_SHELL_PORT || 4322), "127.0.0.1", resolve);
});
if (!offline) console.log(`Blush full-shell review: http://127.0.0.1:${server.address().port}/?width=390&stress=1&guest=1`);
