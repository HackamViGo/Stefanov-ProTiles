/**
 * @file Shared temp-repo git helpers that ignore hook GIT_* and never write user.*.
 */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Child env without inherited git directory overrides (hooks set GIT_DIR etc.).
 *
 * @returns Env safe for temp-repo git.
 */
export function scrubGitEnv(): NodeJS.ProcessEnv {
  const env: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith("GIT_")) {
      continue;
    }
    env[key] = value;
  }
  return env as NodeJS.ProcessEnv;
}

/**
 * Runs git in a temp repo with scrubbed GIT_* env.
 *
 * @param repoRoot - Temporary repository root.
 * @param args - git argv (no leading "git").
 * @throws When git exits non-zero.
 */
export function gitInTempRepo(repoRoot: string, args: string[]): void {
  const result = spawnSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    env: scrubGitEnv(),
  });
  if (result.status !== 0) {
    throw new Error(
      `git ${args.join(" ")} failed:\n${result.stdout || ""}${result.stderr || ""}`,
    );
  }
}

/**
 * `git init` then stage every file (`git add -A`) in a temp fixture repo.
 *
 * @param repoRoot - Temporary repository root.
 * @throws When either git command exits non-zero.
 */
export function gitInitTempRepo(repoRoot: string): void {
  gitInTempRepo(repoRoot, ["init"]);
  gitInTempRepo(repoRoot, ["add", "-A"]);
}

/**
 * Commit with identity via `-c` (never writes user.* into any config).
 *
 * @param repoRoot - Temporary repository root.
 * @param name - Author/committer name for this commit only.
 * @param email - Author/committer email for this commit only.
 * @param message - Commit message.
 * @param extraArgs - Args before `-m` (e.g. `--allow-empty`).
 * @throws When git exits non-zero.
 */
export function commitWithIdentity(
  repoRoot: string,
  name: string,
  email: string,
  message: string,
  extraArgs: string[] = [],
): void {
  gitInTempRepo(repoRoot, [
    "-c",
    `user.name=${name}`,
    "-c",
    `user.email=${email}`,
    "commit",
    ...extraArgs,
    "-m",
    message,
  ]);
}

/**
 * Sets process.env GIT_DIR / INDEX / WORK_TREE to the outer cwd repo, runs fn, restores.
 *
 * @param fn - Body under hook-like GIT_* env.
 */
export function withOuterGitDirEnv(fn: () => void): void {
  const prevDir = process.env["GIT_DIR"];
  const prevIndex = process.env["GIT_INDEX_FILE"];
  const prevWorkTree = process.env["GIT_WORK_TREE"];
  process.env["GIT_DIR"] = join(process.cwd(), ".git");
  process.env["GIT_INDEX_FILE"] = join(process.cwd(), ".git", "index");
  process.env["GIT_WORK_TREE"] = process.cwd();
  try {
    fn();
  } finally {
    if (prevDir === undefined) {
      delete process.env["GIT_DIR"];
    } else {
      process.env["GIT_DIR"] = prevDir;
    }
    if (prevIndex === undefined) {
      delete process.env["GIT_INDEX_FILE"];
    } else {
      process.env["GIT_INDEX_FILE"] = prevIndex;
    }
    if (prevWorkTree === undefined) {
      delete process.env["GIT_WORK_TREE"];
    } else {
      process.env["GIT_WORK_TREE"] = prevWorkTree;
    }
  }
}

/**
 * Asserts outer `.git/config` bytes are unchanged after fn under GIT_DIR.
 *
 * @param fn - Body that may spawn temp-repo git.
 * @throws When outer `.git/config` changes.
 */
export function expectOuterGitConfigUnchanged(fn: () => void): void {
  const outerConfig = join(process.cwd(), ".git", "config");
  const before = readFileSync(outerConfig, "utf8");
  withOuterGitDirEnv(fn);
  if (readFileSync(outerConfig, "utf8") !== before) {
    throw new Error("outer .git/config changed under GIT_DIR");
  }
}
