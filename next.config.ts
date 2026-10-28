import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Unggah foto, musik, dan video dari editor lewat server action, jadi batas bawaan 1 MB terlalu kecil.
  experimental: { serverActions: { bodySizeLimit: "70mb" } },
};

export default nextConfig;
