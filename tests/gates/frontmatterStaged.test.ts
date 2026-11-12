/**
 * @file gate: staged markdown frontmatter helper.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

import {
  assertFrontmatterStaged,
  listStagedMarkdownPaths,
} from "../../scripts/check-frontmatter-staged";

const VALID = `---
kind: standard
id: staged-sample
title: "Sample"
status: draft
created: 2026-11-12
updated: 2026-11-12
---

# Body
`;

describe("check-frontmatter-staged", () => {
  it("listStagedMarkdownPaths returns paths from git", () => {
    const paths = listStagedMarkdownPaths(process.cwd());
    expect(Array.isArray(paths)).toBe(true);
  });

  it("skips when no staged markdown", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "fm-staged-empty-"));
    execFileSync("git", ["init"], { cwd: repoRoot });
    expect(() => {
      assertFrontmatterStaged(repoRoot);
    }).not.toThrow();
  });

  it("fails when staged markdown lacks frontmatter", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "fm-staged-bad-"));
    execFileSync("git", ["init"], { cwd: repoRoot });
    writeFileSync(join(repoRoot, "bad.md"), "# no frontmatter\n");
    execFileSync("git", ["add", "bad.md"], { cwd: repoRoot });
    expect(() => {
      assertFrontmatterStaged(repoRoot);
    }).toThrow(/missing YAML frontmatter/);
  });

  it("passes when staged markdown has valid frontmatter", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "fm-staged-ok-"));
    execFileSync("git", ["init"], { cwd: repoRoot });
    mkdirSync(join(repoRoot, "docs"), { recursive: true });
    writeFileSync(join(repoRoot, "docs", "ok.md"), VALID);
    execFileSync("git", ["add", "docs/ok.md"], { cwd: repoRoot });
    expect(() => {
      assertFrontmatterStaged(repoRoot);
    }).not.toThrow();
  });
});
