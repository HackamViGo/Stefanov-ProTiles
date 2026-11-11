import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  async rewrites() {
    return await Promise.resolve([{ source: "/", destination: "/home" }]);
  },
  async redirects() {
    return await Promise.resolve([
      { source: "/home", destination: "/", permanent: true },
      {
        source: "/calculator/bathroom",
        destination: "/calculator?category=bathroom",
        permanent: false,
      },
      {
        source: "/calculator/interior",
        destination: "/calculator?category=interior",
        permanent: false,
      },
      {
        source: "/calculator/exterior",
        destination: "/calculator?category=exterior",
        permanent: false,
      },
      {
        source: "/calculator/staircase",
        destination: "/calculator?category=staircase",
        permanent: false,
      },
    ]);
  },
};

export default nextConfig;
