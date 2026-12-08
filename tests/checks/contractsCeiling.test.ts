/**
 * @file C7-3 — contracts-ceiling custom check.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

import { makeTempDir } from "../helpers/tempDir";
import {
  addLinkedWorktree,
  commitWithIdentity,
  gitInitTempRepo,
  scrubGitEnv,
} from "../helpers/gitTempRepoHarness";

function runContractsCeiling(cwd: string): {
  status: number | null;
  out: string;
} {
  const result = spawnSync(
    "pnpm",
    ["exec", "tsx", "scripts/checks/contracts-ceiling.ts"],
    {
      cwd,
      encoding: "utf8",
      env: scrubGitEnv() as NodeJS.ProcessEnv,
    },
  );
  return {
    status: result.status,
    out: `${result.stdout}\n${result.stderr}`,
  };
}

function copyScripts(repo: string): void {
  mkdirSync(join(repo, "scripts/checks"), { recursive: true });
  const root = process.cwd();
  for (const name of ["gitRoot.ts", "contracts-ceiling.ts"]) {
    writeFileSync(
      join(repo, "scripts/checks", name),
      readFileSync(join(root, "scripts/checks", name), "utf8"),
    );
  }
}

function initContractsRepo(
  prefix: string,
  prepare?: (repo: string) => void,
): string {
  const repo = makeTempDir(prefix);
  prepare?.(repo);
  copyScripts(repo);
  gitInitTempRepo(repo);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "init",
  });
  return repo;
}

function seedNestedElevenFiles(
  repo: string,
  mode: "all-ts" | "mixed-ext",
): void {
  const rootDir = join(repo, "src/contracts/calculator");
  const nested = join(rootDir, "nested");
  mkdirSync(nested, { recursive: true });
  for (let i = 0; i < 9; i += 1) {
    const body =
      mode === "all-ts"
        ? `export const x${String(i)} = ${String(i)};\n`
        : "export {};\n";
    writeFileSync(join(rootDir, `f${String(i)}.ts`), body);
  }
  if (mode === "all-ts") {
    for (let i = 9; i < 11; i += 1) {
      writeFileSync(
        join(nested, `f${String(i)}.ts`),
        `export const x${String(i)} = ${String(i)};\n`,
      );
    }
    return;
  }
  writeFileSync(join(nested, "widget.tsx"), "export {};\n");
  writeFileSync(join(nested, "data.json"), "{}\n");
}

// spec: C7-3
it("contracts-ceiling passes when the calculator contracts folder is missing", () => {
  const repo = initContractsRepo("contracts-ceiling-", (r) => {
    writeFileSync(join(r, "SPEC.md"), "# S\n");
  });
  expect(runContractsCeiling(repo).status).toBe(0);
});

// spec: C7-3
it("contracts-ceiling fails when more than ten calculator contract files exist", () => {
  const repo = initContractsRepo("contracts-ceiling-over-", (r) => {
    const dir = join(r, "src/contracts/calculator");
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < 11; i += 1) {
      writeFileSync(
        join(dir, `f${String(i)}.ts`),
        `export const x${String(i)} = ${String(i)};\n`,
      );
    }
  });
  expect(runContractsCeiling(repo).status).not.toBe(0);
});

// spec: C7-3
it("contracts-ceiling counts nested calculator contract files toward the ceiling", () => {
  const repo = initContractsRepo("contracts-ceiling-nested-", (r) => {
    seedNestedElevenFiles(r, "all-ts");
  });
  const over = runContractsCeiling(repo);
  expect(over.status).not.toBe(0);
  expect(over.out).toContain("11 files");
});

// spec: C7-3
it("contracts-ceiling counts nested non-.ts calculator contract files", () => {
  const repo = initContractsRepo("contracts-ceiling-mixed-", (r) => {
    seedNestedElevenFiles(r, "mixed-ext");
  });
  const over = runContractsCeiling(repo);
  expect(over.status).not.toBe(0);
  expect(over.out).toContain("11 files");
});

// spec: C7-3
it("contracts-ceiling passes in a linked git worktree", () => {
  const repo = initContractsRepo("contracts-ceiling-wt-");
  const wt = addLinkedWorktree(repo);
  const { status, out } = runContractsCeiling(wt);
  expect(status).toBe(0);
  expect(out).toMatch(/contracts-ceiling: ok/);
});
