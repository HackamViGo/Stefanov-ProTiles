/**
 * @file gate: check-contracts-layout script expectations.
 */

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  assertContractsLayout,
  main as runContractsLayoutCli,
} from "../../scripts/check-contracts-layout";
import {
  createTempRepo,
  seedContractsHomePage,
  writeRepoFile,
} from "../helpers/tempRepo";

describe("check-contracts-layout", () => {
  it("accepts the migrated contracts tree", () => {
    expect(() => {
      assertContractsLayout();
    }).not.toThrow();
  });

  it("main() completes on the live tree", () => {
    expect(() => {
      runContractsLayoutCli();
    }).not.toThrow();
  });

  it("requires src/contracts", () => {
    const repoRoot = createTempRepo("contracts-missing-");
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/missing src\/contracts/);
  });

  it("rejects forbidden marketingPages.ts at contracts root", () => {
    const repoRoot = createTempRepo("contracts-marketing-");
    seedContractsHomePage(repoRoot);
    writeRepoFile(repoRoot, "src/contracts/marketingPages.ts");
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/forbidden path src\/contracts\/marketingPages.ts/);
  });

  it("rejects contracts/inquiry/", () => {
    const repoRoot = createTempRepo("contracts-inquiry-");
    seedContractsHomePage(repoRoot);
    mkdirSync(join(repoRoot, "src", "contracts", "inquiry"), {
      recursive: true,
    });
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/forbidden path src\/contracts\/inquiry/);
  });

  it("rejects unexpected nested contract paths", () => {
    const repoRoot = createTempRepo("contracts-bad-nest-");
    writeRepoFile(repoRoot, "src/contracts/rogue/types/roguePage.ts");
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/unexpected path src\/contracts/);
  });

  it("rejects loose TypeScript at contracts root", () => {
    const repoRoot = createTempRepo("contracts-layout-");
    seedContractsHomePage(repoRoot);
    writeRepoFile(repoRoot, "src/contracts/rogue.ts");
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/no loose .ts at src\/contracts/);
  });
});
