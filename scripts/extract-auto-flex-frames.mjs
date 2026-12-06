import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

// Portable executables can be supplied without installing anything globally.
const ffmpeg = process.env.FFMPEG_PATH || "ffmpeg";
const ffprobe = process.env.FFPROBE_PATH || "ffprobe";
const mapping = {
  D5184CF7: "blush-blossom", D0FE3DF2: "romantic-01",
  "3FB020E8": "sunflower-grace", "776FCD01": "islamic-nabawi",
  F09EBEF6: "islamic-beauty", "37D8B8F5": "crimson-garden",
  "36E4020D": "timeless-java", "0804487E": "pavilion-garden",
};
const seconds = [0, 2, 5, 8, 10, 13, 16, 20, 24, 28, 32, 35, 40, 45, 50, 55];
const manifest = [];
for (const file of readdirSync("vidioflex").filter(file => file.endsWith(".mp4"))) {
  const slug = mapping[file.split("-")[0].split("_")[0]];
  if (!slug) throw new Error(`Unmapped reference: ${file}`);
  const input = path.resolve("vidioflex", file);
  const duration = Number(execFileSync(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", input], { encoding: "utf8" }).trim());
  if (!Number.isFinite(duration)) throw new Error(`Invalid duration: ${file}`);
  const directory = path.join("docs/ref-images/frames", slug);
  mkdirSync(directory, { recursive: true });
  const extracted = seconds.filter(second => second < duration);
  for (const second of extracted) {
    const output = path.join(directory, `${String(second).padStart(2, "0")}s.png`);
    if (existsSync(output)) continue;
    execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-ss", String(second), "-i", input, "-map", "0:v:0", "-frames:v", "1", "-update", "1", output]);
    // Some containers extend past the last video PTS (e.g. Crimson at 45s).
    // Retain the final available frame rather than silently omitting the file.
    if (!existsSync(output)) {
      execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-sseof", "-0.2", "-i", input, "-map", "0:v:0", "-frames:v", "1", "-update", "1", output]);
      console.log(`${slug}/${second}s: final available video frame (container tail)`);
    }
    if (!existsSync(output)) throw new Error(`Frame not written: ${output}`);
  }
  manifest.push({ file, slug, duration, seconds: extracted });
  console.log(`${slug}: ${duration}s, ${extracted.length} frames`);
}
writeFileSync("docs/ref-images/frames/manifest.json", JSON.stringify(manifest, null, 2));
