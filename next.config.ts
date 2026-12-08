import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-a2ab971f6a684226a59d32649368a987.r2.dev",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
