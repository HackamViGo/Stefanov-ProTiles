import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  poweredByHeader: false,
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
  async headers() {
    return await Promise.resolve([
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ]);
  },
};

export default nextConfig;
