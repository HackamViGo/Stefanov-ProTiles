/**
 * @file layout gate: static security headers in next.config; CSP via proxy.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const NEXT_CONFIG = join("next.config.ts");
const PROXY = join("src/proxy.ts");
const CSP_BUILDER = join("src/logic/site/buildContentSecurityPolicy.ts");

describe("security headers contract", () => {
  it("keeps non-CSP headers in next.config and hides X-Powered-By", () => {
    const source = readFileSync(NEXT_CONFIG, "utf8");
    expect(source).toMatch(/poweredByHeader:\s*false/);
    expect(source).toMatch(/X-Frame-Options/);
    expect(source).toMatch(/X-Content-Type-Options.*nosniff/);
    expect(source).toMatch(/Referrer-Policy/);
    expect(source).toMatch(/Permissions-Policy/);
    expect(source).toMatch(/async\s+headers\s*\(\s*\)/);
    expect(source).not.toMatch(/Content-Security-Policy/);
    expect(source).not.toMatch(/THEME_BOOT_SCRIPT_SHA256/);
  });

  it("sets Content-Security-Policy from proxy with a pure logic builder", () => {
    const proxy = readFileSync(PROXY, "utf8");
    const builder = readFileSync(CSP_BUILDER, "utf8");
    expect(proxy).toMatch(/buildContentSecurityPolicy/);
    expect(proxy).toMatch(/Content-Security-Policy/);
    expect(proxy).toMatch(/x-nonce/);
    expect(builder).toMatch(/`script-src \$\{scriptSrc\}`/);
    expect(builder).toMatch(/'strict-dynamic'/);
    expect(builder).toMatch(/"style-src 'self' 'unsafe-inline'"/);
    const scriptSrcBlock = /const scriptSrc = \[([\s\S]*?)\]\.join\(" "\)/.exec(
      builder,
    )?.[1];
    expect(scriptSrcBlock).toBeTruthy();
    expect(scriptSrcBlock).not.toMatch(/unsafe-inline/);
  });
});
