/**
 * @file C11-1 — spec-ids custom check.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { cpSync, mkdirSync } from "node:fs";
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

function copyCheckScripts(repo: string): void {
  mkdirSync(join(repo, "scripts/checks"), { recursive: true });
  const root = process.cwd();
  for (const name of ["gitRoot.ts", "spec-ids.ts"]) {
    writeFileSync(
      join(repo, "scripts/checks", name),
      readFileSync(join(root, `scripts/checks/${name}`), "utf8"),
    );
  }
}

function runSpecIds(cwd: string): { status: number | null; out: string } {
  const result = spawnSync(
    "pnpm",
    ["exec", "tsx", "scripts/checks/spec-ids.ts"],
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

function seedSpecs(repo: string, specBody?: string): void {
  mkdirSync(join(repo, "docs/pages/price-list"), { recursive: true });
  mkdirSync(join(repo, "docs/pages/contacts"), { recursive: true });
  writeFileSync(
    join(repo, "SPEC.md"),
    specBody ??
      "# Spec\n\n- `C99-9` Example.\n\n## 14. Enforcement map\n\n- gate: `C99-9`.\n",
  );
  writeFileSync(join(repo, "docs/pages/price-list/rules.md"), "# P\n");
  writeFileSync(join(repo, "docs/pages/contacts/rules.md"), "# K\n");
}

function initSpecIdsRepo(
  prefix: string,
  testRelPath: string,
  testSource: string,
  specBody?: string,
): string {
  const repo = makeTempDir(prefix);
  seedSpecs(repo, specBody);
  mkdirSync(join(repo, "tests/unit"), { recursive: true });
  writeFileSync(join(repo, testRelPath), testSource);
  copyCheckScripts(repo);
  gitInitTempRepo(repo);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "init",
  });
  return repo;
}

const vitestStub =
  "import { it, expect } from 'vitest';\nit('x', () => { expect(1).toBe(1); });\n";

function fixtureSpecLine(ruleIds: string): string {
  return `${["//", " spec:", " ", ruleIds].join("")}\n`;
}

// spec: C11-1
it("spec-ids fails when a test cites an unknown rule ID", () => {
  const repo = initSpecIdsRepo(
    "spec-ids-",
    "tests/unit/x.test.ts",
    fixtureSpecLine("C88-8") + vitestStub,
  );
  const { status, out } = runSpecIds(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("C88-8");
});

// spec: C11-1
it("spec-ids fails on an empty spec comment", () => {
  const repo = initSpecIdsRepo(
    "spec-ids-empty-",
    "tests/unit/x.test.ts",
    fixtureSpecLine("") + vitestStub,
  );
  const { status, out } = runSpecIds(repo);
  expect(status).not.toBe(0);
  expect(out).toMatch(/Empty.*spec:/);
});

// spec: C11-1
it("spec-ids fails on a bare spec comment with nothing after the colon", () => {
  const repo = initSpecIdsRepo(
    "spec-ids-bare-",
    "tests/unit/x.test.ts",
    `${["//", " spec:"].join("")}\n` + vitestStub,
  );
  const { status, out } = runSpecIds(repo);
  expect(status).not.toBe(0);
  expect(out).toMatch(/Empty.*spec:/);
});

// spec: C11-1
it("spec-ids scans helper modules under tests/", () => {
  const helperSource =
    "export const RULE = 'C88-8';\n" + fixtureSpecLine("C88-8");
  const repo = makeTempDir("spec-ids-helper-");
  seedSpecs(repo);
  mkdirSync(join(repo, "tests/helpers"), { recursive: true });
  writeFileSync(join(repo, "tests/helpers/rules.ts"), helperSource);
  mkdirSync(join(repo, "tests/unit"), { recursive: true });
  writeFileSync(join(repo, "tests/unit/x.test.ts"), vitestStub);
  copyCheckScripts(repo);
  gitInitTempRepo(repo);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "init",
  });
  const { status, out } = runSpecIds(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("C88-8");
  expect(out).toContain("tests/helpers/rules.ts");
});

// spec: C11-1
it("spec-ids fails on a malformed spec token", () => {
  const repo = initSpecIdsRepo(
    "spec-ids-bad-",
    "tests/unit/x.test.ts",
    fixtureSpecLine("not-a-rule") + vitestStub,
  );
  const { status, out } = runSpecIds(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("Malformed");
});

// spec: C11-1
it("spec-ids accepts comma-separated spec IDs on one line", () => {
  const multiSpec =
    "# Spec\n\n- `C99-9` Example.\n- `C99-10` Other.\n\n## 14. Enforcement map\n\n- gate: `C99-9`.\n";
  const repo = initSpecIdsRepo(
    "spec-ids-multi-",
    "tests/unit/x.spec.ts",
    fixtureSpecLine("C99-9, C99-10") + vitestStub,
    multiSpec,
  );
  const { status, out } = runSpecIds(repo);
  expect(status).toBe(0);
  expect(out).toContain("spec-ids: ok");
});

// spec: C11-1
it("spec-ids passes in a linked git worktree", () => {
  const repo = makeTempDir("spec-ids-wt-");
  const root = process.cwd();
  mkdirSync(join(repo, "docs/pages/price-list"), { recursive: true });
  mkdirSync(join(repo, "docs/pages/contacts"), { recursive: true });
  writeFileSync(
    join(repo, "SPEC.md"),
    readFileSync(join(root, "SPEC.md"), "utf8"),
  );
  writeFileSync(
    join(repo, "docs/pages/price-list/rules.md"),
    readFileSync(join(root, "docs/pages/price-list/rules.md"), "utf8"),
  );
  writeFileSync(
    join(repo, "docs/pages/contacts/rules.md"),
    readFileSync(join(root, "docs/pages/contacts/rules.md"), "utf8"),
  );
  // WHY: built specs (ADR-0016) need a test for every unmapped rule, so the
  // worktree copy carries the real tests folder, not a placeholder.
  cpSync(join(root, "tests"), join(repo, "tests"), { recursive: true });
  copyCheckScripts(repo);
  gitInitTempRepo(repo);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "init",
  });
  const wt = addLinkedWorktree(repo);
  const { status, out } = runSpecIds(wt);
  expect(status).toBe(0);
  expect(out).toContain("spec-ids: ok");
});
