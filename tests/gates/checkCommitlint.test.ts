/**
 * @file Coverage for assertCommitlint skip / empty-range / commitlint paths.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { assertCommitlint } from "../../scripts/check-commitlint";

const TMP_ROOT = join(process.cwd(), ".tmp");

function git(repoRoot: string, args: string[]): void {
  const result = spawnSync("git", args, { cwd: repoRoot, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(
      `git ${args.join(" ")} failed: ${result.stderr || result.stdout}`,
    );
  }
}

function seedRepoWithOriginMain(dirName: string): string {
  mkdirSync(TMP_ROOT, { recursive: true });
  const repoRoot = join(TMP_ROOT, dirName);
  rmSync(repoRoot, { recursive: true, force: true });
  mkdirSync(repoRoot, { recursive: true });
  git(repoRoot, ["init"]);
  git(repoRoot, ["config", "user.email", "test@example.com"]);
  git(repoRoot, ["config", "user.name", "Test"]);
  git(repoRoot, ["commit", "--allow-empty", "-m", "chore: seed"]);
  git(repoRoot, ["branch", "-M", "main"]);
  mkdirSync(join(repoRoot, ".git", "refs", "remotes", "origin"), {
    recursive: true,
  });
  const head = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  writeFileSync(
    join(repoRoot, ".git", "refs", "remotes", "origin", "main"),
    `${(head.stdout || "").trim()}\n`,
  );
  return repoRoot;
}

describe("check-commitlint", () => {
  afterEach(() => {
    rmSync(join(TMP_ROOT, "commitlint-empty"), {
      recursive: true,
      force: true,
    });
    rmSync(join(TMP_ROOT, "commitlint-pass"), {
      recursive: true,
      force: true,
    });
    rmSync(join(TMP_ROOT, "commitlint-fail"), {
      recursive: true,
      force: true,
    });
  });

  it("skips when origin/main is unavailable", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "commitlint-skip-"));
    expect(() => {
      assertCommitlint(repoRoot);
    }).not.toThrow();
  });

  it("treats an empty origin/main..HEAD range as OK", () => {
    const repoRoot = seedRepoWithOriginMain("commitlint-empty");
    expect(() => {
      assertCommitlint(repoRoot);
    }).not.toThrow();
  });

  it("accepts the live tree origin/main..HEAD range", () => {
    expect(() => {
      assertCommitlint(process.cwd());
    }).not.toThrow();
  });

  it("passes when commitlint exits zero for a non-empty range", () => {
    const repoRoot = seedRepoWithOriginMain("commitlint-pass");
    git(repoRoot, ["commit", "--allow-empty", "-m", "chore: ahead"]);
    expect(() => {
      assertCommitlint(repoRoot);
    }).not.toThrow();
  });

  it("throws when commitlint exits non-zero", () => {
    const repoRoot = seedRepoWithOriginMain("commitlint-fail");
    git(repoRoot, ["commit", "--allow-empty", "-m", "bad message"]);
    expect(() => {
      assertCommitlint(repoRoot);
    }).toThrow(/check-commitlint/);
  });
});
