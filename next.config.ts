import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: true,
  },
  async rewrites() {
    return [
      { source: "/health/live", destination: "/api/health/live" },
      { source: "/health/ready", destination: "/api/health/ready" },
      { source: "/metrics", destination: "/api/metrics" },
    ];
  },
};

export default nextConfig;
