import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import ffmpeg from "ffmpeg-static";

const directory = "docs/ref-images/frames/blush-cover-stage1";
mkdirSync(directory, { recursive: true });
// Analysis-only crop. This never enters public/ or the invitation's artwork pipeline.
execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-ss", "0.5", "-i", "vidioflex/D5184CF7-AF43-44FE-8E61-85B57E63D21B_516204d008714a398400b8b71aab0b33.mp4", "-vf", "crop=416:810:156:370", "-frames:v", "1", `${directory}/reference-0500ms.png`]);

if (process.argv[2]) {
  const input = process.argv[2];
  const metadata = await sharp(input).metadata();
  const left = Math.floor((metadata.width - 416) / 2);
  const actual = await sharp(input).extract({ left, top: 0, width: 416, height: 810 }).png().toBuffer();
  await sharp(actual).toFile(`${directory}/cover-416x810.png`);
  const heading = Buffer.from('<svg width="856" height="36"><rect width="856" height="36" fill="#f0e9e6"/><g font-family="Arial" font-size="13" fill="#302a2a"><text x="8" y="23">REFERENSI — 0,50 s</text><text x="448" y="23">COVER BARU — data demo, diam</text></g></svg>');
  await sharp({ create: { width: 856, height: 846, channels: 3, background: "#f0e9e6" } }).composite([
    { input: heading, top: 0, left: 0 },
    { input: `${directory}/reference-0500ms.png`, top: 36, left: 0 },
    { input: actual, top: 36, left: 440 },
  ]).png().toFile(`${directory}/comparison-416x810.png`);
  const faded = await sharp(actual).ensureAlpha().linear([1, 1, 1, .5], [0, 0, 0, 0]).png().toBuffer();
  await sharp(`${directory}/reference-0500ms.png`).composite([{ input: faded }]).png().toFile(`${directory}/overlay-50.png`);
  console.log("Equal-area comparison and 50% overlay saved. Different demo identities; no similarity score.");
}
