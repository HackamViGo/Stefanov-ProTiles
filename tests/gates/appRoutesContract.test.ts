/**
 * @file layout gate: App Router dirs match eight slugs + api (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** Main public routes — same set as `content/` top-level page slugs. */
const PAGE_SLUGS = [
  "home",
  "services",
  "projects",
  "price-list",
  "calculator",
  "about-us",
  "contacts",
  "privacy-policy",
] as const;

const APP_ROOT = join("src", "app");

describe("app route layout contract", () => {
  it("serves / from app/home/page.tsx", () => {
    expect(existsSync(join(APP_ROOT, "home", "page.tsx"))).toBe(true);
  });

  it("forbids legacy root page and design preview route", () => {
    expect(existsSync(join(APP_ROOT, "page.tsx"))).toBe(false);
    expect(existsSync(join(APP_ROOT, "design", "page.tsx"))).toBe(false);
  });

  it("allows only eight slug route dirs plus api", () => {
    const routeDirs = readdirSync(APP_ROOT, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    const allowed = new Set<string>([...PAGE_SLUGS, "api"]);
    for (const dir of routeDirs) {
      expect(allowed.has(dir), `unexpected app/${dir}/`).toBe(true);
    }
    for (const slug of PAGE_SLUGS) {
      expect(existsSync(join(APP_ROOT, slug, "page.tsx")), `missing ${slug}`).toBe(
        true,
      );
    }
  });
});
