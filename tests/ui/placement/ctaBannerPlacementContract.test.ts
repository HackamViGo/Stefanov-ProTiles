/**
 * @file UI placement: CtaBanner is home-only (ADR-0003 locked decision).
 */

import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  assertPlacementRules,
  FORBIDDEN_PLACEMENT_PATHS,
  main as runPlacementCli,
} from "../../../scripts/check-placement-rules";
import { createTempRepo, writeRepoFile } from "../../helpers/tempRepo";

const HOME_CTA_BANNER = join(
  "src",
  "ui",
  "components",
  "organisms",
  "home",
  "CtaBanner.tsx",
);

const ALL_FORBIDDEN_LEGACY_PATHS = FORBIDDEN_PLACEMENT_PATHS;

function seedHomeCtaBanner(repoRoot: string): void {
  writeRepoFile(repoRoot, HOME_CTA_BANNER);
}

function expectForbiddenPlacement(repoRoot: string): void {
  expect(() => {
    assertPlacementRules(repoRoot);
  }).toThrow(/forbidden path still present/);
}

describe("CtaBanner placement contract", () => {
  it("passes check-placement-rules on the live tree", () => {
    expect(() => {
      assertPlacementRules();
    }).not.toThrow();
    expect(() => {
      runPlacementCli();
    }).not.toThrow();
  });

  it("requires home CtaBanner", () => {
    const repoRoot = createTempRepo("placement-missing-");
    expect(() => {
      assertPlacementRules(repoRoot);
    }).toThrow(/expected home-only CtaBanner/);
  });

  it.each([
    {
      title: "rejects misplaced pricingTypes",
      relPath: join("src", "logic", "site", "pricingTypes.ts"),
    },
    {
      title: "rejects legacy pricing catalog loader in logic/site",
      relPath: join("src", "logic", "site", "loadPricingCatalog.ts"),
    },
    {
      title: "rejects shared CtaBanner placement",
      relPath: join(
        "src",
        "ui",
        "components",
        "organisms",
        "shared",
        "CtaBanner.tsx",
      ),
    },
  ])("$title", ({ relPath }) => {
    const repoRoot = createTempRepo("placement-forbidden-");
    writeRepoFile(repoRoot, relPath);
    seedHomeCtaBanner(repoRoot);
    expectForbiddenPlacement(repoRoot);
  });

  it("rejects every forbidden legacy placement path", () => {
    const repoRoot = createTempRepo("placement-all-forbidden-");
    for (const relPath of ALL_FORBIDDEN_LEGACY_PATHS) {
      writeRepoFile(repoRoot, relPath);
    }
    seedHomeCtaBanner(repoRoot);
    expectForbiddenPlacement(repoRoot);
  });
});
