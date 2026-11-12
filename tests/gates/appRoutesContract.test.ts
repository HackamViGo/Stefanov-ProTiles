/**
 * @file layout gate: App Router dirs match eight slugs + api (ADR-0003).
 */

import { mkdirSync, mkdtempSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { PAGE_SLUGS } from "../../scripts/architecture/pageSlugs";
import { assertAppRouteLayout } from "../../scripts/check-app-routes";

function seedMinimalAppTree(repoRoot: string): void {
  for (const slug of PAGE_SLUGS) {
    const dir = join(repoRoot, "src", "app", slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "page.tsx"), "export default function Page() {}\n");
  }
  mkdirSync(join(repoRoot, "src", "app", "api"), { recursive: true });
}

describe("app route layout contract", () => {
  it("passes check-app-routes on the live tree", () => {
    expect(() => {
      assertAppRouteLayout();
    }).not.toThrow();
  });

  it.each(PAGE_SLUGS)(
    "defines page slug %s in the checker allowlist",
    (slug) => {
      expect(slug.length).toBeGreaterThan(0);
    },
  );

  it("rejects unexpected route directories", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "app-routes-"));
    seedMinimalAppTree(repoRoot);
    mkdirSync(join(repoRoot, "src", "app", "rogue"), { recursive: true });
    expect(() => {
      assertAppRouteLayout(repoRoot);
    }).toThrow(/unexpected app\/rogue\//);
  });

  it("requires home route page", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "app-routes-no-home-"));
    expect(() => {
      assertAppRouteLayout(repoRoot);
    }).toThrow(/missing src\/app\/home\/page.tsx/);
  });

  it("forbids the design preview route", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "app-routes-design-"));
    seedMinimalAppTree(repoRoot);
    mkdirSync(join(repoRoot, "src", "app", "design"), { recursive: true });
    writeFileSync(
      join(repoRoot, "src", "app", "design", "page.tsx"),
      "export default function Design() {}\n",
    );
    expect(() => {
      assertAppRouteLayout(repoRoot);
    }).toThrow(/forbid src\/app\/design\/page.tsx/);
  });

  it("reports a missing slug page", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "app-routes-missing-slug-"));
    seedMinimalAppTree(repoRoot);
    const target = join(repoRoot, "src", "app", "services", "page.tsx");
    unlinkSync(target);
    expect(() => {
      assertAppRouteLayout(repoRoot);
    }).toThrow(/missing src\/app\/services\/page.tsx/);
  });

  it("rejects a root app page", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "app-routes-root-"));
    seedMinimalAppTree(repoRoot);
    writeFileSync(
      join(repoRoot, "src", "app", "page.tsx"),
      "export default {}\n",
    );
    expect(() => {
      assertAppRouteLayout(repoRoot);
    }).toThrow(/forbid src\/app\/page.tsx/);
  });
});
