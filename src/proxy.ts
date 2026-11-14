/**
 * @file per-request CSP nonce so Next.js can hydrate under a strict script-src.
 */

import { NextResponse, type NextRequest } from "next/server";
import { buildContentSecurityPolicy } from "@/logic/site/buildContentSecurityPolicy";

/**
 * Creates a URL-safe base64 nonce from 16 cryptographically random bytes.
 *
 * @returns Base64-encoded nonce string for CSP and script attributes.
 */
function createRequestNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64");
}

/**
 * Attaches a fresh CSP nonce to the request (for Next) and the response (for browsers).
 *
 * @param request - Incoming Next request.
 * @returns Passthrough response with Content-Security-Policy and x-nonce headers.
 */
export function proxy(request: NextRequest): NextResponse {
  const nonce = createRequestNonce();
  const isDev = process.env.NODE_ENV === "development";
  const contentSecurityPolicy = buildContentSecurityPolicy({ nonce, isDev });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", contentSecurityPolicy);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy);
  response.headers.set("x-nonce", nonce);
  return response;
}

export const config = {
  matcher: [
    {
      source:
        "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
