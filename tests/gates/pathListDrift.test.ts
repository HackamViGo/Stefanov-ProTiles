/**
 * @file fails when layout gate scripts diverge on canonical slug lists.
 */

import { describe, expect, it } from "vitest";

import {
  CONTRACTS_SLUG_DIRS,
  PAGE_SLUGS,
} from "../../scripts/architecture/pageSlugs";
import { readFileSync } from "node:fs";

import { CONTENT_TOP_DIRS } from "../logic/content/contentLayoutContract";

type ProjectConfig = {
  ui: { routes: Record<string, string> };
};

const projectConfig = JSON.parse(
  readFileSync("project.config.json", "utf8"),
) as ProjectConfig;

function setEquals(a: readonly string[], b: readonly string[]): boolean {
  return (
    a.length === b.length &&
    new Set(a).size === a.length &&
    b.every((v) => a.includes(v))
  );
}

describe("path list drift", () => {
  it("layout gate scripts import canonical pageSlugs module", () => {
    for (const rel of [
      "scripts/check-app-routes.ts",
      "scripts/check-template-routes.ts",
      "scripts/check-logic-layout.ts",
      "scripts/check-contracts-layout.ts",
    ]) {
      const source = readFileSync(rel, "utf8");
      expect(source, rel).toContain("./architecture/pageSlugs");
    }
  });

  it("content top dirs minus site match PAGE_SLUGS", () => {
    const pageDirs = CONTENT_TOP_DIRS.filter((name) => name !== "site");
    expect(setEquals(pageDirs, PAGE_SLUGS)).toBe(true);
  });

  it("contracts slug dirs derive from PAGE_SLUGS", () => {
    expect(setEquals(CONTRACTS_SLUG_DIRS, ["site", ...PAGE_SLUGS])).toBe(true);
  });

  it("project.config lists a top-level ui.routes entry per PAGE_SLUG", () => {
    const routeKeys = Object.keys(projectConfig.ui.routes);
    for (const slug of PAGE_SLUGS) {
      const path = slug === "home" ? "/" : `/${slug}`;
      expect(routeKeys, slug).toContain(path);
    }
  });
});
