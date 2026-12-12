// Lightweight, DB-free local preview of the EXACT application renderer/hooks/CSS.
// Fallback for slow Next dev on the 8 GB Windows host, not a second website.
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { randomBytes } from 'node:crypto';
const root=process.cwd(),port=Number(process.env.BLUSH_PREVIEW_PORT||3011);
console.log('Bundling the actual Blush application renderer (no Next server or database).');
const bundle=await build({
  stdin:{resolveDir:root,loader:'tsx',contents:`
    import React from 'react';import {createRoot} from 'react-dom/client';
    import {AutoFlexInvitation} from './components/invitation/auto-flex/invitation';
    import {blushReferenceEvent} from './scripts/fixtures/blush-reference';
    const params=Object.fromEntries(new URLSearchParams(location.search));
    createRoot(document.getElementById('root')).render(<AutoFlexInvitation event={blushReferenceEvent(params)} preview={params.interactive!=='1'} initiallyOpen={params.open==='1'}/>);
  `},bundle:true,write:false,outdir:'preview',jsx:'automatic',minify:true,external:['/auto-flex/*'],define:{'process.env.NODE_ENV':'"production"'},
});
const js=bundle.outputFiles.find(f=>f.path.endsWith('.js')).contents;
const css=bundle.outputFiles.find(f=>f.path.endsWith('.css')).contents;
const html='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Blush Blossom · local preview</title><link rel="stylesheet" href="/preview.css"><style>*{box-sizing:border-box}body{margin:0}button,input,select,textarea{font:inherit}h1,h2,h3,p{margin:0}#root{min-height:100svh}a{color:inherit}</style></head><body><main id="root"></main><script src="/preview.js"></script></body></html>';
const mime={'.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2','.json':'application/json'};
const guests=new Map(),wishes=[];
export const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
  if(req.method==='POST'&&url.pathname==='/api/rsvp/layout-audit-only'){
    try{
      const chunks=[];for await(const chunk of req)chunks.push(chunk);
      const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(typeof data.name!=='string'||!data.name.trim()||data.name.length>100||!['ATTENDING','DECLINED'].includes(data.status)||!Number.isInteger(Number(data.pax))||Number(data.pax)<1||Number(data.pax)>20||typeof data.phone!=='string'||!/^[0-9+()\-\s]*$/.test(data.phone))return json(400,{error:'Data RSVP tidak valid'});
      let guest=data.guestToken?guests.get(data.guestToken):null;
      if(data.guestToken&&!guest)return json(400,{error:'Tamu QA tidak ditemukan'});
      if(!guest){guest={token:randomBytes(24).toString('hex')};guests.set(guest.token,guest);}
      Object.assign(guest,{name:data.name.trim(),phone:data.phone,pax:Number(data.pax),status:data.status});
      return json(200,{token:data.status==='ATTENDING'?guest.token:null,invitationUrl:`/invite/layout-audit-only/guest/${guest.token}`});
    }catch{return json(400,{error:'Data RSVP tidak valid'});}
  }
  if(req.method==='POST'&&url.pathname==='/api/wishes/layout-audit-only'){
    try{
      const chunks=[];for await(const chunk of req)chunks.push(chunk);
      const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(typeof data.name!=='string'||!data.name.trim()||data.name.trim().length>80||typeof data.message!=='string'||!data.message.trim()||data.message.trim().length>600)return json(400,{error:'Ucapan tidak valid.'});
      const wish={id:`qa-${wishes.length+1}`,name:data.name.trim(),message:data.message.trim(),createdAt:new Date().toISOString()};wishes.unshift(wish);return json(200,{wish});
    }catch{return json(400,{error:'Ucapan tidak valid.'});}
  }
  if(req.method!=='GET'){res.writeHead(405,{'Content-Type':'text/plain; charset=utf-8'});res.end('Preview accepts only in-memory synthetic RSVP/wishes for the audit fixture; it never connects to a database.');return;}
  if(url.pathname==='/'||url.pathname==='/dev/blush-reference'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(html);return;}
  if(url.pathname==='/preview.js'||url.pathname==='/preview.css'){res.writeHead(200,{'Content-Type':url.pathname.endsWith('.js')?'text/javascript':'text/css','Cache-Control':'no-store'});res.end(url.pathname.endsWith('.js')?js:css);return;}
  const file=path.resolve(root,'public',decodeURIComponent(url.pathname).slice(1)),publicRoot=path.join(root,'public')+path.sep;
  if(!file.startsWith(publicRoot)||!mime[path.extname(file)]){res.writeHead(404);res.end();return;}
  try{const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
console.log(`Actual Blush renderer (DB-free): http://127.0.0.1:${port}/dev/blush-reference?photos=fixture`);
