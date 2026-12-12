// Public OFL font downloads only. No account, credentials, paid API or upload.
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const folder = 'public/auto-flex/blush/reference/fonts';
await mkdir(folder, { recursive: true });
const families = [
  ['greatvibes', 'GreatVibes-Regular.ttf'],
  ['alexbrush', 'AlexBrush-Regular.ttf'],
  ['italianno', 'Italianno-Regular.ttf'],
  ['stixtwotext', 'STIXTwoText[wght].ttf'],
];
const files = await Promise.all(families.map(async ([family, file]) => {
  const base = `https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/`;
  const result = [];
  for (const [remote, local] of [[file, file], ['OFL.txt', `${family}-OFL.txt`]]) {
    const response = await fetch(base + encodeURIComponent(remote));
    if (!response.ok) throw new Error(`${family}: ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (remote.endsWith('.ttf') && bytes.readUInt32BE(0) !== 0x00010000) throw new Error('Invalid TTF');
    await writeFile(`${folder}/${local}`, bytes, { flag: 'wx' });
    result.push({ file: local, url: base + encodeURIComponent(remote), sha256: createHash('sha256').update(bytes).digest('hex') });
  }
  return result;
}));
await writeFile(`${folder}/sources.json`, JSON.stringify({ license: 'SIL Open Font License 1.1, individual licenses bundled', files: files.flat() }, null, 2) + '\n', { flag: 'wx' });
console.log('Downloaded four licensed font candidates and their OFL licenses.');
