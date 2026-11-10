/**
 * @file UI placement: CtaBanner is home-only (ADR-0003 locked decision).
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const HOME_CTA = join(
  "src",
  "ui",
  "components",
  "organisms",
  "home",
  "CtaBanner.tsx",
);
const FORBIDDEN_SHARED = join(
  "src",
  "ui",
  "components",
  "organisms",
  "shared",
  "CtaBanner.tsx",
);

describe("CtaBanner placement contract", () => {
  it("lives under organisms/home/", () => {
    expect(existsSync(HOME_CTA)).toBe(true);
  });

  it("is not under organisms/shared/", () => {
    expect(existsSync(FORBIDDEN_SHARED)).toBe(false);
  });
});
