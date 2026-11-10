import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

export const MEDIA_ROOT = process.env.MEDIA_DIR || path.join(process.cwd(), "public", "media");

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/mp4", "audio/aac", "audio/ogg", "audio/wav"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export type MediaKind = "image" | "audio" | "video";

export function mediaKind(type: string): MediaKind | null {
  if (IMAGE_TYPES.includes(type)) return "image";
  if (AUDIO_TYPES.includes(type)) return "audio";
  if (VIDEO_TYPES.includes(type)) return "video";
  return null;
}

export async function saveMedia(file: File, folder: string, allowed: MediaKind[] = ["image", "audio", "video"]) {
  const kind = mediaKind(file.type);
  if (!kind || !allowed.includes(kind)) throw new Error("Jenis file tidak didukung.");
  const limit = kind === "video" ? 60 * 1024 * 1024 : 15 * 1024 * 1024;
  if (file.size === 0) throw new Error("File kosong.");
  if (file.size > limit) throw new Error(`Ukuran file maksimal ${Math.round(limit / 1024 / 1024)} MB.`);
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
  const dir = path.join(MEDIA_ROOT, safeFolder);
  await mkdir(dir, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  let name: string;
  if (kind === "image") {
    name = `${id}.webp`;
    await sharp(bytes, { failOn: "none" })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 76, effort: 5, smartSubsample: true })
      .toFile(path.join(dir, name));
  } else {
    const ext = kind === "audio" ? (file.name.toLowerCase().endsWith(".wav") ? "wav" : "mp3") : (file.name.toLowerCase().endsWith(".webm") ? "webm" : file.name.toLowerCase().endsWith(".mov") ? "mov" : "mp4");
    name = `${id}.${ext}`;
    await writeFile(path.join(dir, name), bytes);
  }
  return `/uploads/${safeFolder}/${name}`;
}
