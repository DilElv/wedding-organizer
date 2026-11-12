import { createHash, randomUUID } from "crypto";
import { spawn } from "child_process";
import { mkdtemp, readFile, rm, stat, writeFile } from "fs/promises";
import os from "os";
import path from "path";

// Video galeri: dikompres dulu dengan ffmpeg (H.264 720p, faststart) supaya cepat diputar,
// lalu disimpan di Cloudinary. Poster (gambar sampul) diambil dari detik pertama video.

export const VIDEO_MAX_BYTES = 200 * 1024 * 1024;
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-matroska", "video/3gpp"];

export function isVideo(file: File) {
  return VIDEO_TYPES.includes(file.type) || /\.(mp4|mov|webm|mkv|3gp)$/i.test(file.name);
}

type Cloud = { name: string; key: string; secret: string };

// CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
function cloudConfig(): Cloud {
  const raw = process.env.CLOUDINARY_URL;
  const match = raw?.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (!match) throw new Error("Penyimpanan video belum diatur. Isi CLOUDINARY_URL di file .env server.");
  return { key: match[1], secret: match[2], name: match[3] };
}

async function ffmpegPath() {
  const mod = (await import("ffmpeg-static")) as unknown as { default: string | null };
  if (!mod.default) throw new Error("ffmpeg tidak tersedia untuk sistem ini.");
  return mod.default;
}

function run(bin: string, args: string[]) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true });
    let log = "";
    child.stderr.on("data", (chunk) => { log = (log + chunk.toString()).slice(-4000); });
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve(log) : reject(new Error(`Kompres video gagal (ffmpeg ${code}).`))));
  });
}

// Durasi dari log ffmpeg: "Duration: 00:01:23.45".
function durationOf(log: string) {
  const m = log.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  return m ? Math.round(Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) : null;
}

async function uploadToCloudinary(file: string, kind: "video" | "image", folder: string) {
  const cloud = cloudConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = randomUUID();
  // Parameter yang ditandatangani diurutkan alfabetis, lalu ditambah API secret.
  const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(toSign + cloud.secret).digest("hex");
  const body = new FormData();
  body.append("file", new Blob([new Uint8Array(await readFile(file))]), path.basename(file));
  body.append("api_key", cloud.key);
  body.append("timestamp", String(timestamp));
  body.append("folder", folder);
  body.append("public_id", publicId);
  body.append("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud.name}/${kind}/upload`, { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) throw new Error(`Unggah ke Cloudinary gagal: ${json.error?.message ?? res.status}`);
  return json.secure_url;
}

export type SavedVideo = { url: string; posterUrl: string | null; duration: number | null };

export async function saveVideo(file: File, folder = "javiera/gallery"): Promise<SavedVideo> {
  if (!isVideo(file)) throw new Error("Jenis video tidak didukung. Gunakan MP4, MOV, atau WEBM.");
  if (file.size === 0) throw new Error("File kosong.");
  if (file.size > VIDEO_MAX_BYTES) throw new Error("Ukuran video maksimal 200 MB.");
  cloudConfig(); // gagal lebih awal bila Cloudinary belum diatur

  const ffmpeg = await ffmpegPath();
  const dir = await mkdtemp(path.join(process.env.MEDIA_TMP_DIR || os.tmpdir(), "jv-video-"));
  try {
    const input = path.join(dir, `in${path.extname(file.name) || ".mp4"}`);
    const output = path.join(dir, "out.mp4");
    const poster = path.join(dir, "poster.webp");
    await writeFile(input, Buffer.from(await file.arrayBuffer()));

    // Maks 720p sisi pendek, tanpa memperbesar; dimensi genap untuk H.264.
    const log = await run(ffmpeg, [
      "-y", "-i", input,
      "-vf", "scale='if(gt(iw,ih),-2,min(720,iw))':'if(gt(iw,ih),min(720,ih),-2)'",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p", "-profile:v", "high",
      "-c:a", "aac", "-b:a", "96k", "-ac", "2",
      "-movflags", "+faststart", output,
    ]);
    await run(ffmpeg, ["-y", "-ss", "1", "-i", output, "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", "-c:v", "libwebp", "-quality", "78", poster]).catch(() => null);

    const url = await uploadToCloudinary(output, "video", folder);
    const hasPoster = await stat(poster).then((s) => s.size > 0).catch(() => false);
    const posterUrl = hasPoster ? await uploadToCloudinary(poster, "image", folder).catch(() => null) : null;
    return { url, posterUrl, duration: durationOf(log) };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
