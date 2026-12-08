import http from "node:http";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { build } from "esbuild";

// A lightweight review of the actual cover component, not the old Next/root layout.
// No database, no mutations, no production server, no copied screenshot background.
const root = process.cwd();
const port = Number(process.env.BLUSH_REVIEW_PORT || 4320);
const result = await build({
  stdin: { resolveDir: root, loader: "tsx", contents: `
    import React, {useEffect,useRef,useState} from 'react';
    import {createRoot} from 'react-dom/client';
    import {BlushCover} from './components/invitation/auto-flex/themes/blush/cover';
    import {MotionContext} from './components/invitation/auto-flex/kit/motion';
    const params=new URLSearchParams(location.search);
    const stress=params.get('stress')==='1';
    const bride=stress?'Luffia Annisa Putri Maharani Kusumawardhani':'Nadia';
    const groom=stress?'Muhammad Daffa Abdurrahman Pratama Kusumawardhana':'Faris';
    const model={people:[{nickname:groom,gender:'pria'},{nickname:bride,gender:'wanita'}]};
    const speed=Math.max(.5,Math.min(2,Number(params.get('speed'))||1));
    const duration=Math.max(0,Number(params.get('duration')??1.4));
    const event={eventDate:'2027-12-12T01:00:00.000Z',timezone:'Asia/Jakarta',design:{openingDuration:duration}};
    const guestName=params.get('guest')==='1'?'Bapak Muhammad Abdurrahman dan Keluarga Besar':undefined;
    const width=Math.max(280,Math.min(704,Number(params.get('width'))||416));
    const height=Number(params.get('height'));
    document.getElementById('root').style.width=width+'px';
    if(height>0)document.documentElement.style.setProperty('--review-height',height+'px');
    function Review(){
      const [reduced,setReduced]=useState(true);
      const [opened,setOpened]=useState(false);
      const [opening,setOpening]=useState(false);
      const timer=useRef(null);
      const enabled=!reduced&&params.get('motion')!=='none';
      useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
      useEffect(()=>()=>clearTimeout(timer.current),[]);
      useEffect(()=>{if(opening&&!enabled){clearTimeout(timer.current);setOpening(false);setOpened(true);}},[opening,enabled]);
      const onOpen=()=>{
        if(opening||opened)return;
        if(!enabled||!duration||matchMedia('(prefers-reduced-motion: reduce)').matches){setOpened(true);return;}
        setOpening(true);timer.current=setTimeout(()=>{setOpening(false);setOpened(true);},duration*1000/speed);
      };
      return <MotionContext value={{enabled,parallax:false,particles:false,intensity:params.get('intensity')==='dynamic'?1.25:.65,speed}}>
        <div data-review-motion={enabled?'on':'off'} data-review-opened={opened}>
          <BlushCover event={event} model={model} recipient={guestName||'Tamu Undangan'} guestName={guestName} opened={opened} opening={opening} onOpen={onOpen}/>
        </div>
        {opened&&<p id="status" role="status">Transisi cover selesai. Untuk memeriksa perpindahan ke isi undangan, gunakan /dev/blush-cover-review pada Next dev.</p>}
      </MotionContext>;
    }
    createRoot(document.getElementById('root')).render(<Review/>);
  ` },
  bundle: true, write: false, outdir: "review", jsx: "automatic", minify: true, external: ["/auto-flex/*"],
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = result.outputFiles.find(file => file.path.endsWith(".js")).contents;
const css = result.outputFiles.find(file => file.path.endsWith(".css")).contents;
const html = `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Blush Blossom — Review animasi Tahap 2</title><link rel="stylesheet" href="/cover.css"><style>
*{box-sizing:border-box;min-width:0}html,body{margin:0;background:#eee8e6}body{font-family:serif}h1,p{margin:0}button{font:inherit}#root{margin:auto;max-width:100%;container-type:inline-size}#root svg{flex-shrink:0}#root img{max-width:100%}#root button:focus-visible{outline:3px solid #95536a;outline-offset:5px}#status{position:fixed;bottom:12px;left:12px;right:12px;padding:12px;background:white;border:1px solid #c48f9f;border-radius:8px;z-index:5;font:14px Arial}[data-af-section=cover]{min-height:var(--review-height,100svh);padding-top:calc(var(--review-height,100svh)*.284);padding-bottom:calc(var(--review-height,100svh)*.22)}nextjs-portal{display:none}
</style><main id="root"></main><script src="/cover.js"></script></html>`;

export const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (url.pathname === "/") { response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return response.end(html); }
  if (url.pathname === "/cover.js" || url.pathname === "/cover.css") { response.writeHead(200, { "Content-Type": url.pathname.endsWith(".js") ? "text/javascript" : "text/css" }); return response.end(url.pathname.endsWith(".js") ? js : css); }
  const prefix = url.pathname.startsWith("/auto-flex/blush/cover/") ? "public" : url.pathname.startsWith("/review/") ? "docs/ref-images/frames/blush-cover-stage1" : null;
  if (!prefix) { response.writeHead(404); return response.end(); }
  const base = path.resolve(root, prefix);
  const relative = prefix === "public" ? url.pathname.slice(1) : url.pathname.slice(8);
  const file = path.resolve(base, decodeURIComponent(relative));
  if (!file.startsWith(base + path.sep) || !existsSync(file)) { response.writeHead(404); return response.end(); }
  const types = { ".webp": "image/webp", ".png": "image/png", ".ttf": "font/ttf", ".json": "application/json", ".html": "text/html; charset=utf-8" };
  response.writeHead(200, { "Content-Type": types[path.extname(file)] || "text/plain", "Cache-Control": "no-store" });
  response.end(readFileSync(file));
});
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(port, "127.0.0.1", resolve);
});
console.log(`Blush actual cover review: http://localhost:${server.address().port}/?width=416&height=810`);
