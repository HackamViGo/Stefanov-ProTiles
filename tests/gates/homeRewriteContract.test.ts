/**
 * @file layout gate: public `/` rewrites to app/home (ADR-0003).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const NEXT_CONFIG = join("next.config.ts");

describe("home URL rewrite contract", () => {
  it("rewrites / to /home and permanently redirects /home to /", () => {
    const source = readFileSync(NEXT_CONFIG, "utf8");
    expect(source).toMatch(/async\s+rewrites\s*\(\s*\)/);
    expect(source).toMatch(/source:\s*["']\/["']/);
    expect(source).toMatch(/destination:\s*["']\/home["']/);
    expect(source).toMatch(/async\s+redirects\s*\(\s*\)/);
    expect(source).toMatch(/source:\s*["']\/home["']/);
    expect(source).toMatch(/destination:\s*["']\/["']/);
    expect(source).toMatch(/permanent:\s*true/);
  });
});
