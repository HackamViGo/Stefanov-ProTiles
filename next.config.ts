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
    ]);
  },
};

export default nextConfig;
