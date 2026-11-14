/**
 * @file unit coverage for the sitewide CSP string builder.
 */

import { describe, expect, it } from "vitest";
import { buildContentSecurityPolicy } from "@/logic/site/buildContentSecurityPolicy";

describe("buildContentSecurityPolicy", () => {
  it("emits a nonce script-src without unsafe-inline and adds unsafe-eval only in dev", () => {
    const nonce = "test-nonce-value+/=";
    const production = buildContentSecurityPolicy({ nonce, isDev: false });
    expect(production).toContain(`'nonce-${nonce}'`);
    expect(production).toContain("'strict-dynamic'");
    expect(production).toMatch(/script-src[^;]*'self'/);
    expect(production).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(production).not.toContain("'unsafe-eval'");
    expect(production).toContain("style-src 'self' 'unsafe-inline'");
    expect(production).toContain("default-src 'self'");
    expect(production).toContain("img-src 'self' data: blob:");
    expect(production).toContain("font-src 'self'");
    expect(production).toContain("connect-src 'self'");
    expect(production).toContain("frame-ancestors 'none'");
    expect(production).toContain("base-uri 'self'");
    expect(production).toContain("form-action 'self'");

    const development = buildContentSecurityPolicy({ nonce, isDev: true });
    expect(development).toMatch(/script-src[^;]*'unsafe-eval'/);
    expect(development).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  });
});
