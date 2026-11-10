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
        destination: "/calculator",
        permanent: false,
      },
      {
        source: "/calculator/interior",
        destination: "/calculator",
        permanent: false,
      },
      {
        source: "/calculator/exterior",
        destination: "/calculator",
        permanent: false,
      },
      {
        source: "/calculator/staircase",
        destination: "/calculator",
        permanent: false,
      },
    ]);
  },
};

export default nextConfig;
