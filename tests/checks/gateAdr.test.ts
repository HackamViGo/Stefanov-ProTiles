/**
 * @file C2-8 — gate-adr custom check.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

import { makeTempDir } from "../helpers/tempDir";
import {
  addLinkedWorktree,
  commitWithIdentity,
  gitInTempRepo,
  gitInitTempRepo,
  scrubGitEnv,
  setOriginMainRef,
} from "../helpers/gitTempRepoHarness";

type GateAdrFixture = {
  repo: string;
  withOrigin: boolean;
};

function copyGateAdrTree(repo: string): void {
  mkdirSync(join(repo, "scripts/checks"), { recursive: true });
  mkdirSync(join(repo, ".cursor/hooks/lib"), { recursive: true });
  const root = process.cwd();
  writeFileSync(
    join(repo, "scripts/checks/gitRoot.ts"),
    readFileSync(join(root, "scripts/checks/gitRoot.ts"), "utf8"),
  );
  writeFileSync(
    join(repo, "scripts/checks/gate-adr.ts"),
    readFileSync(join(root, "scripts/checks/gate-adr.ts"), "utf8"),
  );
  writeFileSync(
    join(repo, ".cursor/hooks/lib/rules.mjs"),
    readFileSync(join(root, ".cursor/hooks/lib/rules.mjs"), "utf8"),
  );
}

function gateAdrChildEnv(
  extra: Record<string, string> = {},
): NodeJS.ProcessEnv {
  const env = { ...scrubGitEnv(), ...extra } as NodeJS.ProcessEnv;
  delete env["CI"];
  delete env["ALLOW_GATE_EDIT"];
  return env;
}

function seedAdrs(repo: string): void {
  mkdirSync(join(repo, "docs/adrs"), { recursive: true });
  writeFileSync(join(repo, "docs/adrs/README.md"), "# adrs\n");
}

function initGateAdrRepoWithTrackedAdr(prefix: string): string {
  const repo = makeTempDir(prefix);
  seedAdrs(repo);
  writeFileSync(join(repo, "docs/adrs/ADR-0099.md"), "# old\n");
  writeFileSync(join(repo, "package.json"), '{ "name": "x" }\n');
  copyGateAdrTree(repo);
  gitInitTempRepo(repo);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "base",
  });
  setOriginMainRef(repo);
  return repo;
}

function initGateAdrFixture(
  prefix: string,
  opts: { adrs?: boolean; withOrigin?: boolean } = {},
): GateAdrFixture {
  const { adrs = true, withOrigin = true } = opts;
  const repo = makeTempDir(prefix);
  if (adrs) {
    seedAdrs(repo);
  }
  writeFileSync(join(repo, "package.json"), '{ "name": "x" }\n');
  copyGateAdrTree(repo);
  gitInitTempRepo(repo);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "base",
  });
  if (withOrigin) {
    setOriginMainRef(repo);
  }
  return { repo, withOrigin };
}

function runGateAdr(
  cwd: string,
  env: Record<string, string> = {},
): { status: number | null; out: string } {
  const result = spawnSync(
    "pnpm",
    ["exec", "tsx", "scripts/checks/gate-adr.ts"],
    {
      cwd,
      encoding: "utf8",
      env: gateAdrChildEnv(env),
    },
  );
  return {
    status: result.status,
    out: `${result.stdout}\n${result.stderr}`,
  };
}

// spec: C2-8
it("gate-adr fails on staged protected file without an ADR change", () => {
  const { repo } = initGateAdrFixture("gate-adr-");
  writeFileSync(join(repo, "package.json"), '{ "name": "y" }\n');
  gitInTempRepo(repo, ["add", "package.json"]);
  const { status, out } = runGateAdr(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("package.json");
});

// spec: C2-8
it("ALLOW_GATE_EDIT does not change the check result", () => {
  const { repo } = initGateAdrFixture("gate-adr-flag-");
  writeFileSync(join(repo, "package.json"), '{ "name": "y" }\n');
  gitInTempRepo(repo, ["add", "package.json"]);
  const withoutFlag = runGateAdr(repo);
  const withFlag = runGateAdr(repo, { ALLOW_GATE_EDIT: "1" });
  expect(withoutFlag.status).not.toBe(0);
  expect(withFlag.status).toBe(withoutFlag.status);
  expect(withFlag.out).toContain("package.json");
});

// spec: C2-8
it("passes when a staged protected file has a matching ADR edit", () => {
  const repo = initGateAdrRepoWithTrackedAdr("gate-adr-ok-");
  writeFileSync(join(repo, "package.json"), '{ "name": "y" }\n');
  writeFileSync(join(repo, "docs/adrs/ADR-0099.md"), "# updated\n");
  gitInTempRepo(repo, ["add", "package.json", "docs/adrs/ADR-0099.md"]);
  const { status } = runGateAdr(repo);
  expect(status).toBe(0);
});

// spec: C2-8
it("fails with a clear message when origin/main is missing", () => {
  const { repo } = initGateAdrFixture("gate-adr-no-origin-", {
    withOrigin: false,
  });
  const { status, out } = runGateAdr(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("origin/main");
});

// spec: C2-8
it("fails when docs/adrs is missing and a protected file changes", () => {
  const { repo } = initGateAdrFixture("gate-adr-no-adrs-", { adrs: false });
  rmSync(join(repo, "docs"), { recursive: true, force: true });
  writeFileSync(join(repo, "package.json"), '{ "name": "y" }\n');
  gitInTempRepo(repo, ["add", "package.json"]);
  const { status, out } = runGateAdr(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("docs/adrs/");
});

// spec: C2-8
it("sees staged deletions of protected files", () => {
  const { repo } = initGateAdrFixture("gate-adr-del-");
  gitInTempRepo(repo, ["rm", "package.json"]);
  const { status, out } = runGateAdr(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("package.json");
});

// spec: C2-8
it("uses merge-base against origin/main when CI=true", () => {
  const { repo } = initGateAdrFixture("gate-adr-ci-");
  writeFileSync(join(repo, "package.json"), '{ "name": "y" }\n');
  gitInTempRepo(repo, ["add", "package.json"]);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "protected change",
  });
  const { status, out } = runGateAdr(repo, { CI: "true" });
  expect(status).not.toBe(0);
  expect(out).toContain("package.json");
});

// spec: C2-8
it("does not treat a staged ADR deletion as an ADR update", () => {
  const repo = initGateAdrRepoWithTrackedAdr("gate-adr-adr-del-");
  writeFileSync(join(repo, "package.json"), '{ "name": "y" }\n');
  gitInTempRepo(repo, ["rm", "docs/adrs/ADR-0099.md"]);
  gitInTempRepo(repo, ["add", "package.json"]);
  const { status, out } = runGateAdr(repo);
  expect(status).not.toBe(0);
  expect(out).toContain("package.json");
});

// spec: C2-8
it("passes in a linked git worktree", () => {
  const { repo } = initGateAdrFixture("gate-adr-wt-");
  writeFileSync(join(repo, "README.md"), "# fixture\n");
  gitInTempRepo(repo, ["add", "README.md"]);
  commitWithIdentity({
    repoRoot: repo,
    name: "t",
    email: "t@t",
    message: "readme",
  });
  const wt = addLinkedWorktree(repo);
  const { status, out } = runGateAdr(wt);
  expect(status).toBe(0);
  expect(out).toContain("gate-adr: ok");
});
