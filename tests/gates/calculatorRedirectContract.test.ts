/**
 * @file layout gate: legacy calculator branch paths redirect to query URLs.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const NEXT_CONFIG = join("next.config.ts");

const LEGACY_BRANCH_REDIRECTS: { source: string; category: string }[] = [
  { source: "/calculator/bathroom", category: "bathroom" },
  { source: "/calculator/interior", category: "interior" },
  { source: "/calculator/exterior", category: "exterior" },
  { source: "/calculator/staircase", category: "staircase" },
];

describe("calculator legacy path redirects", () => {
  it("maps branch paths to /calculator?category=", () => {
    const source = readFileSync(NEXT_CONFIG, "utf8");
    for (const row of LEGACY_BRANCH_REDIRECTS) {
      expect(source).toMatch(
        new RegExp(
          `source:\\s*["']${row.source.replace("/", "\\/")}["'][\\s\\S]*?destination:\\s*["']/calculator\\?category=${row.category}["']`,
        ),
      );
    }
    expect(source).toMatch(/permanent:\s*false/);
  });
});
