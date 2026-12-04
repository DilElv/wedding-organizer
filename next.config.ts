import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Unggah foto, musik, dan video dari editor lewat server action, jadi batas bawaan 1 MB terlalu kecil.
  // Galeri bisa menerima video sampai 200 MB (dikompres lalu disimpan di Cloudinary).
  experimental: { serverActions: { bodySizeLimit: "220mb" }, cpus: 1 },
  // Biner ffmpeg tidak boleh ikut dibundel; dipanggil langsung dari node_modules.
  serverExternalPackages: ["ffmpeg-static"],
  async redirects() {
    return [
      { source: "/portofolio", destination: "/galeri", permanent: true },
      { source: "/portofolio/:slug", destination: "/galeri", permanent: true },
    ];
  },
};

export default nextConfig;
