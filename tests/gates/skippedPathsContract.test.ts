/**
 * @file Contract for bypass allowlist skippedPaths — product trees forbidden.
 */

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  isAllowedSkippedPath,
  listSkippedPathProblems,
} from "../../scripts/bypass-scan/skippedPaths";

const ROOT = process.cwd();
const ALLOWLIST = join(ROOT, "scripts", "bypass-allowlist.json");

describe("skippedPaths contract", () => {
  it("rejects product and markdown paths", () => {
    expect(isAllowedSkippedPath("src/ui/foo.ts")).toBe(false);
    expect(isAllowedSkippedPath("tests/**")).toBe(false);
    expect(isAllowedSkippedPath("scripts/gates/run.ts")).toBe(false);
    expect(isAllowedSkippedPath("docs/**")).toBe(false);
    expect(isAllowedSkippedPath("content/home.json")).toBe(false);
    expect(isAllowedSkippedPath("README.md")).toBe(false);
    expect(isAllowedSkippedPath("**/*.md")).toBe(false);
  });

  it("allows generated/system paths only", () => {
    expect(isAllowedSkippedPath("node_modules/**")).toBe(true);
    expect(isAllowedSkippedPath(".next/")).toBe(true);
    expect(isAllowedSkippedPath("coverage/**")).toBe(true);
    expect(isAllowedSkippedPath(".git/")).toBe(true);
    expect(isAllowedSkippedPath("pnpm-lock.yaml")).toBe(true);
    expect(isAllowedSkippedPath("public/media/hero.avif")).toBe(true);
  });

  it("requires skippedPaths on the live allowlist and rejects product trees", () => {
    if (!existsSync(ALLOWLIST)) {
      throw new Error("missing scripts/bypass-allowlist.json");
    }
    const parsed = JSON.parse(readFileSync(ALLOWLIST, "utf8")) as {
      skippedPaths?: string[];
      entries?: { note?: string }[];
    };
    expect(parsed.skippedPaths).toBeDefined();
    expect(listSkippedPathProblems(parsed.skippedPaths)).toEqual([]);
    for (const row of parsed.entries ?? []) {
      expect((row.note ?? "").trim().length).toBeGreaterThan(0);
    }
  });
});
