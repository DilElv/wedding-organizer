import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { launchChrome } from "./lib/chrome-audit.mjs";

// Actual top-level mobile viewports, actual client shell, preview adapter only.
// A source fingerprint prevents reusing results after any relevant edit.
process.env.BLUSH_REVIEW_STATIC = "1";
const { server } = await import("./serve-blush-invitation-review.mjs");
const output = process.env.BLUSH_QA_OUTPUT || "docs/ref-images/frames/blush-stage5";
mkdirSync(output, { recursive: true });
const wrapper=readFileSync("docs/ref-images/frames/blush-stage3/offline-review.html","utf8");
const source=JSON.parse(wrapper.match(/const source=(.*);window\.loadBlushCase=/)[1]);
writeFileSync(`${output}/after-source.html`,source);
const inputs = ["components/invitation/auto-flex/themes/blush", "public/auto-flex/blush/cover", "components/invitation/auto-flex/kit"];
const hash = createHash("sha256");
function fingerprint(directory) { for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a,b)=>a.name.localeCompare(b.name))) { const file=path.join(directory,entry.name); if(entry.isDirectory())fingerprint(file);else{hash.update(file);hash.update(readFileSync(file));} } }
inputs.forEach(fingerprint);
for(const file of ["components/invitation/auto-flex/invitation.tsx", "components/invitation/auto-flex/shell.module.css", "scripts/blush-stage4-audit.mjs", "scripts/serve-blush-invitation-review.mjs"])hash.update(readFileSync(file));
const revision = hash.digest("hex");
const pause = ms => new Promise(resolve => setTimeout(resolve,ms));
const browser = await launchChrome({args:["--disable-gpu"]});
const results=[];
const flow=["cover","intro","quote","couple","countdown","event","livestream","gallery","gift","finale"];
try {
  const page=await browser.newPage();
  await page.activate();
  // Deterministic offline QA: no remote font requests may stall React's stylesheet.
  // Local Pinyon remains enabled. Display/body use their declared fallback stacks.
  await page.cdp.send("Network.enable");
  await page.cdp.send("Network.setBlockedURLs",{urls:["https://fonts.googleapis.com/*","https://fonts.gstatic.com/*"]});
  const errors=[];
  page.on("pageerror", error=>errors.push(error));
  async function until(fn,label){ const deadline=Date.now()+20000; while(!(await page.evaluate(fn))){if(Date.now()>deadline)throw new Error(`Timeout: ${label}`);await pause(60);} }
  async function screenshot(file){ const capture=await page.cdp.send("Page.captureScreenshot",{format:"png"}); const bytes=Buffer.from(capture.data,"base64");writeFileSync(`${output}/${file}.png`,bytes);return bytes; }
  const cases=[];
  for(const width of [390,430])for(const stress of [false,true])for(const photos of ["without","with"])cases.push({width,stress,photos});
  for (const width of [390,430]) cases.push({width,stress:true,photos:"without",extra:"motion=none"},{width,stress:true,photos:"without",extra:"duration=0"},{width,stress:true,photos:"with",reduced:true});
  for(const item of cases){
    const key=`${item.width}-${item.stress?"long":"normal"}-${item.photos}${item.extra?`-${item.extra.replace("=","-")}`:""}${item.reduced?"-reduced":""}`;
    const file=`${output}/${key}-report.json`;
    if(existsSync(file)){const saved=JSON.parse(readFileSync(file));if(saved.pass&&saved.revision===revision){results.push(saved);console.log(`Retained current PASS ${key}`);continue;}}
    if(process.env.BLUSH_QA_CASE&&key!==process.env.BLUSH_QA_CASE)continue;
    const result={...item,revision,harness:process.env.BLUSH_QA_URL?"next-development-ssr-hydration":"actual-client-shell-top-level-mobile",pass:false};
    writeFileSync(file,JSON.stringify(result,null,2));
    console.log(`START ${key}`);
    errors.length=0;
    await page.setViewport({width:item.width,height:844,deviceScaleFactor:1});
    console.log(`VIEWPORT ${key}`);
    await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:item.reduced?"reduce":"no-preference"}]);
    console.log(`MEDIA ${key}`);
    const url=`${process.env.BLUSH_QA_URL || pathToFileURL(path.resolve(`${output}/after-source.html`)).href}?width=${item.width}&stress=${Number(item.stress)}&guest=1&photos=${item.photos}&${item.extra||""}`;
    try { await page.goto(url,{timeout:20000}); }
    catch(error){
      // Chrome can report ERR_ABORTED after committing this navigation. Inspect it;
      // never replay an opening or other action after an uncertain outcome.
      const state=await page.evaluate(()=>({url:location.href,root:!!document.getElementById("root"),ready:document.readyState}));
      result.navigation={error:String(error),...state};
      console.log("Navigation inspection",JSON.stringify(state));
      if(state.url!==url||!state.root)throw error;
    }
    console.log(`NAVIGATED ${key}`);
    await page.waitForSelector("[data-af-section=cover] button",{timeout:20000});
    console.log(`MOUNTED ${key}`);
    await until(()=>[...document.querySelectorAll("[data-af-section=cover] img")].every(i=>i.complete&&i.naturalWidth>0),"cover artwork");
    await until(()=>document.querySelector("[data-autoflex]").dataset.motion===(matchMedia("(prefers-reduced-motion: reduce)").matches||new URLSearchParams(location.search).get("motion")==="none"?"off":"on"),"motion preference");
    if(!item.reduced&&item.extra!=="motion=none")await until(()=>document.querySelector('[data-af-part="blush-cover-art"]').dataset.running==="true","visible garden activation");
    await until(()=>document.fonts.check('48px "Blush Pinyon"'),"local script font");
    await until(()=>!document.querySelector("[data-af-section=cover]").getAnimations({subtree:true}).some(a=>Number.isFinite(a.effect.getTiming().iterations)&&a.playState==="running"),"entrance");
    result.cover=await page.evaluate(()=>{
      const cover=document.querySelector("[data-af-section=cover]"), button=cover.querySelector("button"), copy=cover.querySelector("[data-af-part=cover-copy]");
      const rect=button.getBoundingClientRect();
      const text=[...copy.children].map(n=>({text:n.textContent,rect:n.getBoundingClientRect().toJSON()}));
      const outside=[...copy.querySelectorAll("*")].filter(n=>{if(n.closest("svg"))return false;const r=n.getBoundingClientRect();return r.left<0||r.right>innerWidth;}).map(n=>n.textContent);
      return {viewport:innerWidth,height:innerHeight,coverWidth:cover.offsetWidth,coverHeight:cover.offsetHeight,scrollWidth:document.documentElement.scrollWidth,buttonHeight:rect.height,buttonBottom:rect.bottom,layers:cover.querySelectorAll("[data-blush-layer]").length,text,outside};
    });
    await screenshot(`${key}-cover`);
    if(!item.stress&&item.photos==="without")await screenshot(`after-${item.width}`);
    await page.evaluate(()=>{const b=document.querySelector("[data-af-section=cover] button");b.scrollIntoView({block:"center",behavior:"instant"});b.focus();});
    for(const type of ["keyDown","keyUp"])await page.cdp.send("Input.dispatchKeyEvent",{type,key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
    await until(()=>!!document.querySelector("[data-af-section=intro]"),"keyboard opening");
    result.landing=await page.evaluate(()=>({focus:document.activeElement.dataset.afSection,top:document.querySelector("[data-af-section=intro]").getBoundingClientRect().top,coverAnimations:document.querySelector("[data-af-section=cover]").getAnimations({subtree:true}).length}));
    result.order=await page.evaluate(()=>[...document.querySelectorAll("[data-af-section]")].map(s=>s.dataset.afSection));
    result.sections=[];
    const tiles=[];
    for(const [index,type] of flow.entries()){
      if(type!=="cover"){
        await page.evaluate(async type=>{
          const section=document.querySelector(`[data-af-section=${type}]`), start=section.getBoundingClientRect().top+scrollY;
          for(let y=start;y<start+section.offsetHeight;y+=innerHeight*.6){scrollTo({top:y,behavior:"instant"});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
          section.scrollIntoView({block:"start",behavior:"instant"});
          const deadline=Date.now()+15000;while([...section.querySelectorAll("img")].some(i=>!i.complete||!i.naturalWidth)){if(Date.now()>deadline)throw Error('Section image deadline');await new Promise(r=>setTimeout(r,50));}
        },type);
        await until(()=>![...document.querySelectorAll('[data-reveal="pending"]')].some(n=>{const r=n.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;}),"natural reveals");
        await until(()=>![...document.querySelectorAll("[data-af-section]")].find(s=>s.getBoundingClientRect().top>=-1&&s.getBoundingClientRect().top<2)?.getAnimations({subtree:true}).some(a=>Number.isFinite(a.effect.getTiming().iterations)&&a.playState==="running"),"finite animations");
      }else await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
      const sectionResult=await page.evaluate(type=>{
        const section=document.querySelector(`[data-af-section=${type}]`);
        const outside=[...section.querySelectorAll("*")].filter(n=>{if(n.closest("svg,dialog")||!n.getClientRects().length||getComputedStyle(n).position==="absolute")return false;const r=n.getBoundingClientRect();return r.left<-.75||r.right>innerWidth+.75;}).map(n=>({tag:n.tagName,text:n.textContent.slice(0,80)}));
        return {type,height:section.offsetHeight,scrollWidth:document.documentElement.scrollWidth,opacity:getComputedStyle(section).opacity,pending:section.querySelectorAll('[data-reveal="pending"]').length,outside};
      },type);
      result.sections.push(sectionResult);
      const bytes=await screenshot(`${key}-${type}`);
      tiles.push({input:await sharp(bytes).resize(195,422).png().toBuffer(),left:index%5*195,top:Math.floor(index/5)*447+25});
      tiles.push({input:Buffer.from(`<svg width="195" height="25"><text x="5" y="18" font-size="13">${item.width}px · ${type}</text></svg>`),left:index%5*195,top:Math.floor(index/5)*447});
      writeFileSync(file,JSON.stringify(result,null,2));
    }
    result.final=await page.evaluate(async()=>{
      const grid=document.querySelector('[data-af-part="gallery-grid"] button');let gallery=null;
      if(grid){grid.click();await new Promise(r=>requestAnimationFrame(r));const dialog=document.querySelector("dialog");const opened=dialog.open;dialog.querySelector("button").click();gallery={opened,closed:!dialog.open};}
      const allImages=[...document.images].every(i=>i.complete&&i.naturalWidth>0);
      const pending=document.querySelectorAll('[data-reveal="pending"]').length;
      const preview=document.querySelector('[data-af-part="rsvp-wishes"]').textContent.includes("Pratinjau tidak mengirim data tamu");
      scrollTo({top:0,behavior:"instant"});await new Promise(r=>requestAnimationFrame(r));
      return {gallery,allImages,pending,preview,coverOpacity:getComputedStyle(document.querySelector('[data-af-part="cover-copy"]')).opacity,coverAnimations:document.querySelector('[data-af-section="cover"]').getAnimations({subtree:true}).length};
    });
    result.errors=[...errors];
    writeFileSync(file,JSON.stringify(result,null,2));
    assert.equal(result.cover.viewport,item.width);assert.equal(result.cover.scrollWidth,item.width);assert.equal(result.cover.coverWidth,item.width);assert.ok(result.cover.buttonHeight>=44);assert.equal(result.cover.layers,22);assert.deepEqual(result.cover.outside,[]);
    assert.deepEqual(result.order,flow);assert.equal(result.landing.focus,"intro");assert.ok(Math.abs(result.landing.top)<=1);assert.equal(result.landing.coverAnimations,0);
    for(const s of result.sections){assert.ok(s.height>100);assert.equal(s.scrollWidth,item.width);assert.equal(s.opacity,"1");assert.equal(s.pending,0);assert.deepEqual(s.outside,[],s.type);}
    assert.equal(result.final.pending,0);assert.equal(result.final.preview,true);assert.equal(result.final.allImages,true);assert.equal(result.final.coverOpacity,"1");assert.equal(result.final.coverAnimations,0);
    if(item.photos==="with"){assert.equal(result.final.gallery.opened,true);assert.equal(result.final.gallery.closed,true);}
    assert.deepEqual(errors,[]);
    await sharp({create:{width:975,height:894,channels:3,background:"#eee8e6"}}).composite(tiles).png().toFile(`${output}/${key}-contact.png`);
    result.pass=true;results.push(result);writeFileSync(file,JSON.stringify(result,null,2));writeFileSync(`${output}/qa-report.json`,JSON.stringify({revision,results},null,2));console.log(`PASS ${key}`);
  }
  await page.close();
} finally {await browser.close();server.close();}
