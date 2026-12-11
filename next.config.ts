import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: "standalone",
  poweredByHeader: false,
  // Tanpa optimizer gambar: hemat RAM di VM bersama dan aman lintas arsitektur (arm64)
  images: { unoptimized: true },
};

export default nextConfig;
