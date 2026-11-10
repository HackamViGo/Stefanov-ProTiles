/**
 * @file content-audit: path to page-phase scope mapping.
 */

import { describe, expect, it } from "vitest";

import { scopesForPath } from "../../scripts/content-audit/routeScope";

describe("routeScope", () => {
  it("maps home loader paths to home scope", () => {
    expect(scopesForPath("src/logic/home/loadHomePage.ts")).toEqual(["home"]);
  });

  it("maps unknown paths to infra", () => {
    expect(scopesForPath("package.json")).toEqual(["infra"]);
  });

  it("deduplicates multiple prefix hits", () => {
    const scopes = scopesForPath(
      "src/ui/components/templates/home/HomePageTemplate.tsx",
    );
    expect(scopes).toContain("home");
    expect(new Set(scopes).size).toBe(scopes.length);
  });
});
