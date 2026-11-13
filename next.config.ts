import type { NextConfig } from "next";

/** CSP hash for `themeBootScript` in `useThemeChoice.ts` (must stay in sync). */
const THEME_BOOT_SCRIPT_SHA256 =
  "'sha256-eweF68PWqNHgnHzkW/2/FKpVUQpabwN5idkMRnYGFHs='";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${THEME_BOOT_SCRIPT_SHA256}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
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
