// Bundle the same existing site font families, eliminating build-time Google calls.
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const folder='public/fonts';await mkdir(folder,{recursive:true});
const records=[];
for(const [family,file] of [['cormorantgaramond','CormorantGaramond[wght].ttf'],['manrope','Manrope[wght].ttf'],['plusjakartasans','PlusJakartaSans[wght].ttf']]){
  for(const [remote,local] of [[file,file],['OFL.txt',`${family}-OFL.txt`]]){
    const url=`https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/${encodeURIComponent(remote)}`;
    const response=await fetch(url);if(!response.ok)throw new Error(`${family} ${response.status}`);
    const bytes=Buffer.from(await response.arrayBuffer());
    if(remote.endsWith('.ttf')&&bytes.readUInt32BE(0)!==0x00010000)throw new Error('Invalid TTF');
    await writeFile(`${folder}/${local}`,bytes,{flag:'wx'});records.push({file:local,url,sha256:createHash('sha256').update(bytes).digest('hex')});
  }
}
await writeFile(`${folder}/sources.json`,JSON.stringify({license:'SIL Open Font License 1.1; bundled per family. Same existing site font families, no theme redesign.',files:records},null,2)+'\n',{flag:'wx'});
console.log('Bundled the existing Cormorant Garamond, Manrope and Plus Jakarta Sans families locally.');
