import type { NextConfig } from "next";
import {
  CALCULATOR_URL_SEGMENTS,
  calculatorPath,
} from "./src/contracts/site/siteRoutes";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

/** `/kalkulator?category=<id>` lands on the branch page of that id. */
const categoryRedirects = Object.keys(CALCULATOR_URL_SEGMENTS).map((id) => ({
  source: calculatorPath(),
  has: [{ type: "query" as const, key: "category", value: id }],
  destination: calculatorPath(id),
  permanent: false,
}));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  poweredByHeader: false,
  // WHY: the owner opens the dev server from his phone on the home Wi-Fi
  // (http://192.168.68.x:3000); dev only, production ignores it.
  allowedDevOrigins: ["192.168.68.*"],
  async redirects() {
    return await Promise.resolve([
      { source: "/home", destination: "/", permanent: true },
      ...categoryRedirects,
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
