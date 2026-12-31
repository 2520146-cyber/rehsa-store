import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Payment proofs and uploaded media are stored on disk (see README for S3 migration)
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  serverExternalPackages: ["bcryptjs"],
  // Minimal self-contained runtime for deployment (node .next/standalone/server.js)
  output: "standalone",
};

export default nextConfig;
