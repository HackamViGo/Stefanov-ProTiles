/**
 * @file Coverage for assertCommitlint skip / empty-range / commitlint paths.
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { makeTempDir } from "../helpers/tempDir";

import { assertCommitlint } from "../../scripts/check-commitlint";
import {
  commitWithIdentity,
  expectOuterGitConfigUnchanged,
  gitInTempRepo,
  scrubGitEnv,
} from "./gitTempRepoHarness";

const SEED_NAME = "Test";
const SEED_EMAIL = "test@example.com";

function seedRepoWithOriginMain(dirName: string): string {
  const repoRoot = makeTempDir(`commitlint-${dirName}-`);
  gitInTempRepo(repoRoot, ["init"]);
  commitWithIdentity(repoRoot, SEED_NAME, SEED_EMAIL, "chore: seed", [
    "--allow-empty",
  ]);
  gitInTempRepo(repoRoot, ["branch", "-M", "main"]);
  mkdirSync(join(repoRoot, ".git", "refs", "remotes", "origin"), {
    recursive: true,
  });
  const head = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: repoRoot,
    encoding: "utf8",
    env: scrubGitEnv(),
  });
  writeFileSync(
    join(repoRoot, ".git", "refs", "remotes", "origin", "main"),
    `${(head.stdout || "").trim()}\n`,
  );
  return repoRoot;
}

describe("check-commitlint", () => {
  it("skips when origin/main is unavailable", () => {
    const repoRoot = makeTempDir("commitlint-skip-");
    gitInTempRepo(repoRoot, ["init"]);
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
    commitWithIdentity(repoRoot, SEED_NAME, SEED_EMAIL, "chore: ahead", [
      "--allow-empty",
    ]);
    expect(() => {
      assertCommitlint(repoRoot);
    }).not.toThrow();
  });

  it("throws when commitlint exits non-zero", () => {
    const repoRoot = seedRepoWithOriginMain("commitlint-fail");
    commitWithIdentity(repoRoot, SEED_NAME, SEED_EMAIL, "bad message", [
      "--allow-empty",
    ]);
    expect(() => {
      assertCommitlint(repoRoot);
    }).toThrow(/check-commitlint/);
  });

  it("does not mutate outer .git/config user.* under GIT_DIR", () => {
    expect(() => {
      expectOuterGitConfigUnchanged(() => {
        seedRepoWithOriginMain("commitlint-guard");
      });
    }).not.toThrow();
  });
});
