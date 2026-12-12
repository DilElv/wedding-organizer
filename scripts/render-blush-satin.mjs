// Original CPU-raster cloth study. Heightfield normals, anisotropic satin sheen,
// long curved folds and individual fringe threads; no image APIs/reference pixels.
// Always temporary, never acceptance of reference-specific cloth fidelity.
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const W=848,H=1648,dir='public/auto-flex/blush/reference/local';
await mkdir(dir,{recursive:true});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{const t=clamp(v);return t*t*(3-2*t);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const shadow=[151,110,122],base=[229,196,210],ridge=[254,247,252];
const records=[];
async function save(id,data){
  const png=await sharp(data,{raw:{width:W,height:H,channels:4}}).png().toBuffer();
  const webp=await sharp(png).webp({quality:95,alphaQuality:100}).toBuffer();
  await writeFile(`${dir}/${id}.png`,png);await writeFile(`${dir}/${id}.webp`,webp);
  const sha256=createHash('sha256').update(webp).digest('hex');
  records.push({id,sha256,pngSha256:createHash('sha256').update(png).digest('hex'),dimensions:[W,H],method:'Original analytic cloth-heightfield shading with curved folds, anisotropic highlights and individual fringe. No AI or external imagery.',status:'temporary'});
  return png;
}
function color(fold,normal,thread=0){
  // Fine luminous ridges over wider translucent rose half-tones/deep troughs.
  const light=clamp(.40+.30*normal+.23*fold);
  const satin=Math.pow(clamp((normal+.15)/1.15),12)*.47;
  let c=light<.5?mix(shadow,base,light*2):mix(base,ridge,(light-.5)*1.5);
  c=mix(c,ridge,satin);
  return c.map(v=>Math.round(clamp(v+thread,0,255)));
}
const panel=[];
for(const right of [false,true]){
  const pixels=Buffer.alloc(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=(right?W-1-x:x)/W,v=y/H;
    const t=clamp((v-.10)/.9);
    // Early S02 triangular aperture: inner cloth edge curves toward lower centre.
    const inner=.045+.405*Math.pow(t,1.47);
    const edge=smooth((inner-u)*W/1.6);
    if(!edge||v<.105)continue;
    const q=u/inner;
    const phase=q*7.8*Math.PI+.28*Math.sin(v*4.8+q*3)+.36*v;
    const h=Math.sin(phase)+.26*Math.sin(phase*2.03+.3)+.10*Math.sin(phase*3.1+v);
    const slope=Math.cos(phase)+.53*Math.cos(phase*2.03+.3)+.23*Math.cos(phase*3.1+v);
    const n=(.68-.65*slope)/Math.sqrt(1+slope*slope);
    const grain=(Math.sin(x*2.4+y*.3)*Math.sin(y*1.33+x*.11))*.36;
    const c=color(h*.48,n,grain);
    const i=(y*W+x)*4;pixels[i]=c[0];pixels[i+1]=c[1];pixels[i+2]=c[2];pixels[i+3]=Math.round(edge*255);
  }
  panel.push(await save(right?'curtain-right':'curtain-left',pixels));
}
const swag=Buffer.alloc(W*H*4);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=Math.abs(x-W/2)/(W/2),v=y/H;
  const top=.109-.018*u,drop=.012+.24*Math.pow(u,.72),bottom=top+drop;
  if(v<top-.002||v>bottom+.052)continue;
  const t=(v-top)/drop;
  let alpha=0,c;
  if(t>=0&&t<=1){
    const phase=t*5.4*Math.PI+.22*Math.sin(u*6+t*2);
    const slope=Math.cos(phase)+.34*Math.cos(phase*2+.8);
    const n=(.6-.68*slope)/Math.sqrt(1+slope*slope);
    c=color(Math.sin(phase)*.47,n);
    alpha=Math.min(smooth((v-top)*H/2),smooth((bottom-v)*H/2));
  }else if(v>bottom){
    const length=.034+.008*Math.sin(x*1.31),down=v-bottom;
    const thread=Math.sin(x*1.7+down*25);
    const strand=Math.pow(clamp((thread+.7)/1.7),4);
    alpha=strand*smooth((length-down)*H/3)*.96;
    c=mix(shadow,ridge,clamp(.58+thread*.32));
  }
  if(!c)continue;
  const i=(y*W+x)*4;swag[i]=c[0];swag[i+1]=c[1];swag[i+2]=c[2];swag[i+3]=Math.round(alpha*255);
}
const top=await save('curtain-swag',swag);
const composite=await sharp({create:{width:W,height:H,channels:4,background:'#fef4f7'}}).composite([...panel,top].map(input=>({input,left:0,top:0}))).raw().toBuffer();
await save('curtain-composite',composite);
// Tiny non-semantic airborne petal above the hero, never fake Arabic or a logo.
const petal=Buffer.alloc(W*H*4);
for(let y=215;y<280;y++)for(let x=399;x<447;x++){
  const u=(x-422)/14,v=(y-245)/25,r=u*u+v*v;
  if(r>1)continue;const a=smooth((1-r)*8),i=(y*W+x)*4,c=mix([184,147,154],[239,208,217],clamp(.55+.35*u-.2*v));
  petal[i]=c[0];petal[i+1]=c[1];petal[i+2]=c[2];petal[i+3]=Math.round(a*210);
}
await save('airborne-accent',petal);
await writeFile(`${dir}/cloth-provenance.json`,JSON.stringify({status:'temporary-original-raster-cloth-not-final-reference-art',assets:records,limitations:'Analytic cloth, not the source satin; visible folds/fringe need final art acceptance. No reference pixels, providers, uploads or paid services.'},null,2)+'\n');
const file='public/auto-flex/blush/reference/asset-manifest.json',manifest=JSON.parse(await readFile(file,'utf8'));
for(const item of records){const a=manifest.assets.find(a=>a.id===item.id);if(a&&a.status!=='accepted')Object.assign(a,{src:`/auto-flex/blush/reference/local/${item.id}.webp`,sha256:item.sha256,status:'temporary',reason:item.method,provenance:'/auto-flex/blush/reference/local/cloth-provenance.json'});}
await writeFile(file,JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({originalRasterStudies:records.map(r=>r.id),accepted:0,finalFidelity:false},null,2));
