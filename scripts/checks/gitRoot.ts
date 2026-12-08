/**
 * @file Git repo root via rev-parse (works in worktrees; never reads `.git` directly).
 */

import { spawnSync } from "node:child_process";

/**
 * Child env without inherited `GIT_*` hook overrides (hooks set `GIT_DIR`, etc.).
 *
 * @returns Env safe for gate git calls and temp-repo fixtures.
 */
export function scrubGitEnv(): Record<string, string | undefined> {
  const env: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith("GIT_")) {
      continue;
    }
    env[key] = value;
  }
  return env;
}

/**
 * Returns the absolute repository root.
 *
 * @returns Repository root path from `git rev-parse --show-toplevel`.
 * @throws When not inside a git repository.
 */
export function gitRepoRoot(): string {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    encoding: "utf8",
    env: scrubGitEnv() as NodeJS.ProcessEnv,
  });
  if (result.status !== 0) {
    throw new Error(result.stderr || "git rev-parse failed");
  }
  return result.stdout.trim();
}

/**
 * Runs git with scrubbed `GIT_*` hook overrides.
 *
 * @param args - git argv after `git`.
 * @returns stdout on success.
 * @throws When git exits non-zero.
 */
export function gitOutput(args: string[]): string {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    env: scrubGitEnv() as NodeJS.ProcessEnv,
  });
  if (result.status !== 0) {
    throw new Error(
      `git ${args.join(" ")} failed:\n${result.stdout}\n${result.stderr}`,
    );
  }
  return result.stdout;
}
