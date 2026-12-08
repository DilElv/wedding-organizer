import http from "node:http";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "tailwindcss";
import loadConfig from "tailwindcss/loadConfig.js";

// Local fallback when Next dev startup is unstable. Uses the actual invitation
// shell/layout/hooks/CSS, not a copy of the opening timer or section markup.
// Public forms are unreachable in preview; fail closed if accidentally rendered.
const root = process.cwd();
const offline = process.env.BLUSH_REVIEW_STATIC === "1";
const baseline = process.env.BLUSH_REVIEW_BASELINE === "1";
const baselineFiles = new Map();
if (baseline) {
  // One Git invocation, not a synchronous process per browser image request.
  const archive = execFileSync("git", ["archive", "HEAD", "components", "public/auto-flex/blush/cover"], { maxBuffer: 40 * 1024 * 1024 });
  for (let offset = 0; offset + 512 <= archive.length;) {
    const header = archive.subarray(offset, offset + 512);
    const text = (start, end) => header.subarray(start, end).toString().replace(/\0.*$/s, "");
    const name = text(0, 100); if (!name) break;
    const prefix = text(345, 500);
    const size = parseInt(text(124, 136).trim() || "0", 8);
    if (text(156, 157) !== "5") baselineFiles.set(prefix ? `${prefix}/${name}` : name, archive.subarray(offset + 512, offset + 512 + size));
    offset += 512 + Math.ceil(size / 512) * 512;
  }
}
const gitFile = file => {
  const data = baselineFiles.get(path.relative(root, file).replaceAll(path.sep, "/"));
  if (!data) throw new Error(`No baseline file: ${file}`);
  return data;
};
const mime = { ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".ttf": "font/ttf" };
const asset = url => `data:${mime[path.extname(url)]};base64,${readFileSync(path.join(root, "public", url)).toString("base64")}`;
const assetPaths = readdirSync("public/auto-flex/blush/cover").filter(name => name.endsWith(".webp")).map(name => `/auto-flex/blush/cover/${name}`);
const assets = offline ? Object.fromEntries(assetPaths.map(url => [url, asset(url)])) : {};
const result = await build({
  stdin: { resolveDir: root, loader: "tsx", contents: `
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {AutoFlexInvitation} from './components/invitation/auto-flex/invitation';
    import {BlushThemeThumb} from './components/invitation/auto-flex/themes/blush/thumbnail';
    import {autoFlexOptions} from './components/invitation/auto-flex/catalog';
    import {auditEvent} from './scripts/fixtures/invitation';
    const params=new URLSearchParams(window.__BLUSH_QA_QUERY??location.search);
    const stress=params.get('stress')==='1';
    const event=auditEvent('BLUSH_BLOSSOM',stress);
    if(!stress){event.brideName='Nadia';event.groomName='Raka';}
    event.eventDate='2027-12-12T01:00:00.000Z';
    const localPhotos=${JSON.stringify(offline ? Object.fromEntries(["pasangan-taman", "pasangan-modern", "dekorasi", "bunga"].map(name => [`/studio/scenes/${name}.webp`, asset(`/studio/scenes/${name}.webp`)])) : {})};
    for(const key of ['coverImage','groomPhoto','bridePhoto'])event[key]=localPhotos[event[key]]||event[key];
    event.galleryImages=event.galleryImages.map(url=>localPhotos[url]||url);
    const speed=Number(params.get('speed'));
    const duration=Number(params.get('duration'));
    event.design={...event.design,
      // Deterministic local QA: the cover script is bundled; secondary type falls
      // back to Georgia unless remoteFonts=1 explicitly tests Google delivery.
      fonts:params.get('remoteFonts')==='1'&&!${offline}?event.design.fonts:{display:'Georgia',body:'Georgia',script:'Blush Pinyon'},
      motion:params.get('motion')==='none'?'none':event.design.motion,
      motionSpeed:params.has('speed')&&Number.isFinite(speed)?Math.max(.5,Math.min(2,speed)):event.design.motionSpeed,
      openingDuration:params.has('duration')&&Number.isFinite(duration)?Math.max(0,Math.min(10,duration)):event.design.openingDuration,
      autoFlex:{...autoFlexOptions(),photoMode:params.get('photos')==='with'?'with':'without'}
    };
    const element=document.getElementById('root');
    element.style.width=Math.max(280,Math.min(704,Number(params.get('width'))||390))+'px';
    const invitation=<AutoFlexInvitation event={event} preview initiallyOpen={params.get('opened')==='1'} guestName={params.get('guest')==='1'?'Bapak Muhammad Abdurrahman dan Keluarga Besar':undefined}/>;
    function Review(){
      const dialog=React.useRef(null);
      React.useEffect(()=>{if(params.get('dialog')==='1')dialog.current.showModal();},[]);
      if(params.get('thumb')==='1')return <BlushThemeThumb/>;
      if(params.get('dialog')==='1')return <dialog ref={dialog} data-invitation-scroll style={{position:'fixed',inset:0,margin:0,width:'100vw',maxWidth:'none',height:'100dvh',maxHeight:'none',overflowY:'auto',border:0,padding:0}}><div style={{width:element.style.width,maxWidth:'100%',margin:'auto'}}>{invitation}</div></dialog>;
      return invitation;
    }
    createRoot(element).render(<Review/>);
  ` },
  bundle: true, write: false, outdir: "review", jsx: "automatic", minify: true, external: ["/auto-flex/*"],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "no-public-form-actions", setup(build) {
    if (baseline) build.onLoad({ filter: /\.(tsx?|css|json)$/ }, args => {
      if (!args.path.startsWith(path.join(root, "components")) && !args.path.startsWith(path.join(root, "public"))) return;
      try {
        const loader = args.path.endsWith(".module.css") ? "local-css" : path.extname(args.path).slice(1);
        return { contents: gitFile(args.path).toString(), loader, resolveDir: path.dirname(args.path) };
      } catch { return; }
    });
    build.onResolve({ filter: /(?:^|\/)(?:rsvp-panel|wishes-panel)$/ }, args => ({ path: args.path, namespace: "preview-guard" }));
    build.onLoad({ filter: /.*/, namespace: "preview-guard" }, () => ({ contents: `export function RsvpPanel(){throw new Error('Public RSVP is disabled in local QA')} export function WishesPanel(){throw new Error('Public wishes are disabled in local QA')}`, loader: "js" }));
    if (offline) build.onLoad({ filter: /themes[\\/]blush[\\/]cover\.tsx$/ }, args => ({
      // Relocate only image URLs for an offline artifact; all component logic stays intact.
      contents: readFileSync(args.path, "utf8").replace('src={`/auto-flex/blush/cover/${name}.webp?v=living-2`}', 'src={window.__BLUSH_QA_ASSETS[`/auto-flex/blush/cover/${name}.webp`]}'),
      loader: "tsx", resolveDir: path.dirname(args.path),
    }));
    if (offline) build.onLoad({ filter: /themes[\\/]blush[\\/]thumbnail\.tsx$/ }, args => ({
      contents: readFileSync(args.path, "utf8").replaceAll('href={`/auto-flex/blush/cover/${name}.webp?v=living-2`}', 'href={window.__BLUSH_QA_ASSETS[`/auto-flex/blush/cover/${name}.webp`]}'),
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
  const file = path.resolve("docs/ref-images/frames/blush-living-garden/interactive-preview.html");
  mkdirSync(path.dirname(file), { recursive: true });
  const wrapper = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Blush — Living Garden preview</title><style>body{margin:0;padding:20px;background:#eee8e6;color:#54283a;font:14px Arial}header{max-width:760px;margin:0 auto 16px;line-height:1.6}button{padding:9px 13px;margin:4px;border:1px solid #c69eac;border-radius:99px;background:#fffaf4;color:#54283a;cursor:pointer}iframe{display:block;max-width:100%;border:0;background:#fff;margin:12px auto;box-shadow:0 12px 60px #54283a18}small{display:block}</style><header><strong>Blush Blossom · Living Garden</strong><small>Data contoh, bukan undangan produksi. Klik Buka Undangan, lalu scroll di dalam preview.</small><div id="controls"></div></header><iframe title="Pratinjau interaktif Blush" id="review" width="390" height="810"></iframe><script>const source=${JSON.stringify(source).replace(/<\/script/gi, "<\\/script")};window.loadBlushCase=(width,stress=false,photos='without',extra='')=>{const frame=document.getElementById('review');frame.width=width;frame.srcdoc=source.replace('<main id="root"','<script>window.__BLUSH_QA_QUERY='+JSON.stringify('width='+width+'&stress='+Number(stress)+'&photos='+photos+'&'+extra)+';<\\/script><main id="root"');};const add=(text,action)=>{const button=document.createElement('button');button.textContent=text;button.onclick=action;document.getElementById('controls').append(button);};for(const width of [320,390,430])add(width+' px',()=>loadBlushCase(width));add('Dengan foto',()=>loadBlushCase(390,false,'with'));add('Nama panjang',()=>loadBlushCase(320,true));add('Thumbnail baru',()=>loadBlushCase(390,false,'without','thumb=1'));add('Tanpa animasi',()=>loadBlushCase(390,false,'without','motion=none'));loadBlushCase(390);</script></html>`;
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
  response.end(baseline && file.includes(`${path.sep}blush${path.sep}cover${path.sep}`) ? gitFile(file) : readFileSync(file));
});
if (!offline) await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(Number(process.env.BLUSH_SHELL_PORT || 4322), "127.0.0.1", resolve);
});
if (!offline) console.log(`Blush full-shell review: http://127.0.0.1:${server.address().port}/?width=390&stress=1&guest=1`);
