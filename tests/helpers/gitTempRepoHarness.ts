/**
 * @file Shared temp-repo git helpers that ignore hook GIT_* and never write user.*.
 */

import { spawnSync } from "node:child_process";
import { onTestFinished } from "vitest";

import { scrubGitEnv } from "../../scripts/checks/gitRoot";

import { makeTempDir } from "./tempDir";

export { scrubGitEnv };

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
    env: scrubGitEnv() as NodeJS.ProcessEnv,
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
 * Points `refs/remotes/origin/main` at the current `HEAD` (local gate-adr fixtures).
 *
 * @param repoRoot - Temporary repository root.
 */
export function setOriginMainRef(repoRoot: string): void {
  gitInTempRepo(repoRoot, ["update-ref", "refs/remotes/origin/main", "HEAD"]);
}

/** Arguments for {@link commitWithIdentity} in temporary repositories. */
export type CommitWithIdentityInput = {
  /** Temporary repository root. */
  repoRoot: string;
  /** Author/committer name for this commit only. */
  name: string;
  /** Author/committer email for this commit only. */
  email: string;
  /** Commit message. */
  message: string;
  /** Args before `-m` (e.g. `--allow-empty`). */
  extraArgs?: string[];
};

/**
 * Commits staged changes with a one-off author (never writes `user.*` config).
 *
 * @param input - Repository root, identity fields, and commit message.
 */
export function commitWithIdentity(input: CommitWithIdentityInput): void {
  const { repoRoot, name, email, message, extraArgs = [] } = input;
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
 * Adds a linked worktree at `HEAD` and removes it when the test finishes.
 *
 * @param repoRoot - Main repository root (not a bare repo).
 * @returns Absolute path to the new worktree.
 * @throws When `git worktree add` fails.
 */
export function addLinkedWorktree(repoRoot: string): string {
  const wtPath = makeTempDir("git-wt-");
  const add = spawnSync(
    "git",
    ["worktree", "add", "--detach", wtPath, "HEAD"],
    {
      cwd: repoRoot,
      encoding: "utf8",
      env: scrubGitEnv() as NodeJS.ProcessEnv,
    },
  );
  if (add.status !== 0) {
    throw new Error(
      `git worktree add failed:\n${add.stdout || ""}${add.stderr || ""}`,
    );
  }
  onTestFinished(() => {
    spawnSync("git", ["worktree", "remove", "--force", wtPath], {
      cwd: repoRoot,
      encoding: "utf8",
      env: scrubGitEnv() as NodeJS.ProcessEnv,
    });
  });
  return wtPath;
}
