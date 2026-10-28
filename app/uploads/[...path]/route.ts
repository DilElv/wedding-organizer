import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { NextResponse } from "next/server";
import { MEDIA_ROOT } from "@/lib/media";

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".avif": "image/avif",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".m4a": "audio/mp4",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime",
};

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });

// Menyajikan file unggahan. Mendukung permintaan Range, yang wajib untuk memutar audio dan video di Safari/iOS,
// dan menutup aliran dengan benar saat klien memutus koneksi.
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const segments = (await params).path ?? [];
  if (!segments.length || segments.some((part) => part.includes("..") || part.includes("/") || part.includes("\\"))) return notFound();
  const filePath = path.join(MEDIA_ROOT, ...segments);
  try {
    const info = await stat(filePath);
    if (!info.isFile()) return notFound();
    const type = CONTENT_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    const headers: Record<string, string> = {
      "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff",
    };

    let start = 0;
    let end = info.size - 1;
    let status = 200;
    const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
    if (range && (range[1] || range[2])) {
      if (range[1]) { start = Number(range[1]); end = range[2] ? Math.min(Number(range[2]), end) : end; }
      else { start = Math.max(0, info.size - Number(range[2])); }
      if (start > end || start >= info.size) return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
      status = 206;
      headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
    }
    headers["Content-Length"] = String(end - start + 1);

    const node = createReadStream(filePath, { start, end });
    node.on("error", () => node.destroy());
    request.signal.addEventListener("abort", () => node.destroy(), { once: true });
    return new NextResponse(Readable.toWeb(node) as ReadableStream, { status, headers });
  } catch {
    return notFound();
  }
}
