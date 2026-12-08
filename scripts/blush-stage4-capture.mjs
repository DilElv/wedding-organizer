import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { spawnSync } from "node:child_process";
import sharp from "sharp";
import ffmpeg from "ffmpeg-static";
import { launchChrome } from "./lib/chrome-audit.mjs";

process.env.BLUSH_REVIEW_STATIC = "1";
const { server } = await import("./serve-blush-invitation-review.mjs");

const output = "docs/ref-images/frames/blush-stage4";
mkdirSync(output, { recursive: true });
const browser = await launchChrome({args:["--disable-gpu"]});
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error));
  await page.cdp.send("Network.enable");
  await page.cdp.send("Network.setBlockedURLs",{urls:["https://fonts.googleapis.com/*","https://fonts.gstatic.com/*"]});
  const baseline=JSON.parse(readFileSync(`${output}/before-review.html`,"utf8").match(/const source=(.*);window\.loadBlushCase=/)[1]).replaceAll("https://fonts.googleapis.com/css2?","data:text/css,");
  writeFileSync(`${output}/before-source.html`,baseline);
  const afterSource=JSON.parse(readFileSync("docs/ref-images/frames/blush-stage3/offline-review.html","utf8").match(/const source=(.*);window\.loadBlushCase=/)[1]);
  writeFileSync(`${output}/after-source.html`,afterSource);
  async function goto(url){
    try{await page.goto(url,{timeout:20000});}
    catch(error){const committed=await page.evaluate(()=>({url:location.href,root:!!document.getElementById("root")}));if(committed.url!==url||!committed.root)throw error;}
    await page.waitForSelector("[data-af-section=cover] button",{timeout:20000});
    await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll("[data-af-section=cover] img")].map(i=>i.decode()));await document.fonts.load('48px "Blush Pinyon"');});
    const deadline=Date.now()+20000;
    while(await page.evaluate(()=>document.querySelector("[data-af-section=cover]").getAnimations({subtree:true}).some(a=>Number.isFinite(a.effect.getTiming().iterations)&&a.playState==="running"))){if(Date.now()>deadline)throw Error("Entrance timeout");await pause(70);}
  }
  async function shot(file){const shot=await page.cdp.send("Page.captureScreenshot",{format:"png"});const bytes=Buffer.from(shot.data,"base64");writeFileSync(`${output}/${file}.png`,bytes);return bytes;}
  for (const width of [390, 430]) {
    await page.setViewport({width,height:844,deviceScaleFactor:1});
    await goto(`${pathToFileURL(path.resolve(`${output}/before-source.html`)).href}?width=${width}&guest=1`);
    const before=await shot(`before-${width}`);
    await goto(`${pathToFileURL(path.resolve(`${output}/after-source.html`)).href}?width=${width}&guest=1`);
    const after=await shot(`after-${width}`);
    await sharp({create:{width:width*2,height:844,channels:3,background:"#fff"}}).composite([{input:before,left:0,top:0},{input:after,left:width,top:0}]).png().toFile(`${output}/comparison-${width}.png`);
    const frames=[];const times=[];
    const start=await page.evaluate(()=>performance.now());
    for(let index=0;index<4;index++){frames.push(await shot(`motion-${width}-${String(frames.length).padStart(3,"0")}`));times.push(await page.evaluate(()=>performance.now()));await pause(500);}
    await page.evaluate(()=>{const button=document.querySelector("[data-af-section=cover] button");button.focus();window.__openTime=performance.now();});
    for(const type of ["keyDown","keyUp"])await page.cdp.send("Input.dispatchKeyEvent",{type,key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
    for(let index=0;index<20;index++){frames.push(await shot(`motion-${width}-${String(frames.length).padStart(3,"0")}`));times.push(await page.evaluate(()=>performance.now()));await pause(90);}
    const opened=await page.evaluate(()=>({intro:!!document.querySelector("[data-af-section=intro]"),focus:document.activeElement.dataset.afSection,openTime:window.__openTime,viewport:innerWidth}));
    writeFileSync(`${output}/motion-${width}-timing.json`,JSON.stringify({start,times,opened,frames:frames.length,description:"Real-time viewport captures; no seeked animation or reference pixels"},null,2));
    const tiles=[];
    for(let i=0;i<frames.length;i++){tiles.push({input:await sharp(frames[i]).resize(156,338).png().toBuffer(),left:i%8*156,top:Math.floor(i/8)*360+22});tiles.push({input:Buffer.from(`<svg width="156" height="22"><text x="4" y="16" font-size="12">${((times[i]-start)/1000).toFixed(2)}s</text></svg>`),left:i%8*156,top:Math.floor(i/8)*360});}
    await sharp({create:{width:1248,height:1080,channels:3,background:"#eee8e6"}}).composite(tiles).png().toFile(`${output}/motion-${width}-sequence.png`);
    const concat=frames.map((_,i)=>`file 'motion-${width}-${String(i).padStart(3,"0")}.png'\nduration ${i+1<times.length?(times[i+1]-times[i])/1000:.2}`).join("\n");
    writeFileSync(`${output}/motion-${width}.txt`,concat);
    const encoded=spawnSync(ffmpeg,["-hide_banner","-loglevel","error","-f","concat","-safe","0","-i",`${output}/motion-${width}.txt`,"-vf","fps=12","-c:v","libx264","-pix_fmt","yuv420p","-movflags","+faststart","-y",`${output}/motion-${width}.mp4`],{encoding:"utf8"});
    if(encoded.status!==0)throw Error(encoded.stderr);
    console.log(`Saved before/after and real motion ${width}px`);
  }
  writeFileSync(`${output}/capture-errors.json`, JSON.stringify(errors));
  await page.close();
} finally { await browser.close(); server.close(); }
