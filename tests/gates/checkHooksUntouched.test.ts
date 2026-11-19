/**
 * @file Pre-commit guard: staged changes must not touch tracked Cursor hooks.
 */

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { gitInitTempRepo, gitInTempRepo } from "./gitTempRepoHarness";

const ROOT = process.cwd();
const CHECK = join(ROOT, "scripts/check-hooks-untouched.mjs");
const KEY_REL = join(".USER", "owner-hooks-key.txt");

function stageHooksJson(withKey: boolean): string {
  const repo = mkdtempSync(join(tmpdir(), "hooks-check-"));
  gitInitTempRepo(repo);
  mkdirSync(join(repo, ".cursor", "hooks"), { recursive: true });
  writeFileSync(join(repo, ".cursor/hooks.json"), "{}\n", "utf8");
  if (withKey) {
    mkdirSync(join(repo, ".USER"), { recursive: true });
    writeFileSync(join(repo, KEY_REL), "x\n", "utf8");
  }
  gitInTempRepo(repo, ["add", ".cursor/hooks.json"]);
  return repo;
}

function runCheck(repo: string, ownerEnv: string | undefined) {
  const env = { ...process.env };
  delete env["OWNER_HOOKS_COMMIT"];
  if (ownerEnv !== undefined) {
    env["OWNER_HOOKS_COMMIT"] = ownerEnv;
  }
  return spawnSync("node", [CHECK], { cwd: repo, encoding: "utf8", env });
}

describe("check-hooks-untouched", () => {
  it("exits zero when staged files omit .cursor/hooks*", () => {
    const repo = mkdtempSync(join(tmpdir(), "hooks-check-"));
    gitInitTempRepo(repo);
    writeFileSync(join(repo, "ok.txt"), "ok\n", "utf8");
    gitInTempRepo(repo, ["add", "ok.txt"]);
    const result = runCheck(repo, undefined);
    expect(result.status, result.stderr).toBe(0);
  });

  it("exits non-zero when .cursor/hooks.json is staged", () => {
    const result = runCheck(stageHooksJson(false), undefined);
    expect(result.status, result.stderr).not.toBe(0);
    expect(result.stderr).toMatch(/check-hooks-untouched/);
  });

  it("still blocks with the env flag but without the key file", () => {
    const result = runCheck(stageHooksJson(false), "1");
    expect(result.status, result.stderr).not.toBe(0);
  });

  it("still blocks with the key file but without the env flag", () => {
    const result = runCheck(stageHooksJson(true), undefined);
    expect(result.status, result.stderr).not.toBe(0);
  });

  it("allows the commit with the env flag and the key file", () => {
    const result = runCheck(stageHooksJson(true), "1");
    expect(result.status, result.stderr).toBe(0);
  });
});
