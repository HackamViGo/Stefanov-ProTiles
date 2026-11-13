/**
 * @file layout gate: security headers in next.config.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const NEXT_CONFIG = join("next.config.ts");

describe("security headers contract", () => {
  it("sets CSP, frame denial, nosniff, referrer, permissions, and hides X-Powered-By", () => {
    const source = readFileSync(NEXT_CONFIG, "utf8");
    expect(source).toMatch(/poweredByHeader:\s*false/);
    expect(source).toMatch(/Content-Security-Policy/);
    expect(source).toMatch(/X-Frame-Options/);
    expect(source).toMatch(/X-Content-Type-Options.*nosniff/);
    expect(source).toMatch(/Referrer-Policy/);
    expect(source).toMatch(/Permissions-Policy/);
    expect(source).toMatch(/THEME_BOOT_SCRIPT_SHA256/);
    expect(source).toMatch(/async\s+headers\s*\(\s*\)/);
  });
});
