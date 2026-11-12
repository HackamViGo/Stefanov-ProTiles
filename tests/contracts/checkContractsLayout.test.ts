/**
 * @file gate: check-contracts-layout script expectations.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
  assertContractsLayout,
  main as runContractsLayoutCli,
} from "../../scripts/check-contracts-layout";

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
    const repoRoot = mkdtempSync(join(tmpdir(), "contracts-missing-"));
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/missing src\/contracts/);
  });

  it("rejects forbidden marketingPages.ts at contracts root", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "contracts-marketing-"));
    const homeDir = join(repoRoot, "src", "contracts", "home");
    mkdirSync(homeDir, { recursive: true });
    writeFileSync(join(homeDir, "homePage.ts"), "export {}\n");
    writeFileSync(
      join(repoRoot, "src", "contracts", "marketingPages.ts"),
      "export {}\n",
    );
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/forbidden path src\/contracts\/marketingPages.ts/);
  });

  it("rejects contracts/inquiry/", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "contracts-inquiry-"));
    const homeDir = join(repoRoot, "src", "contracts", "home");
    mkdirSync(homeDir, { recursive: true });
    writeFileSync(join(homeDir, "homePage.ts"), "export {}\n");
    mkdirSync(join(repoRoot, "src", "contracts", "inquiry"), {
      recursive: true,
    });
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/forbidden path src\/contracts\/inquiry/);
  });

  it("rejects unexpected nested contract paths", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "contracts-bad-nest-"));
    const rogueDir = join(repoRoot, "src", "contracts", "rogue", "types");
    mkdirSync(rogueDir, { recursive: true });
    writeFileSync(join(rogueDir, "roguePage.ts"), "export {}\n");
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/unexpected path src\/contracts/);
  });

  it("rejects loose TypeScript at contracts root", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "contracts-layout-"));
    const contractsRoot = join(repoRoot, "src", "contracts", "home");
    mkdirSync(contractsRoot, { recursive: true });
    writeFileSync(join(contractsRoot, "homePage.ts"), "export {}\n");
    writeFileSync(
      join(repoRoot, "src", "contracts", "rogue.ts"),
      "export {}\n",
    );
    expect(() => {
      assertContractsLayout(repoRoot);
    }).toThrow(/no loose .ts at src\/contracts/);
  });
});
