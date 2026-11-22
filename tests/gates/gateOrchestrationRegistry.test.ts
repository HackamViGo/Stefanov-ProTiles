/**
 * @file Guards the gate registry for package scripts, tiers, paths, and duplicate command bodies.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHECKS,
  COMMIT_CHECK_IDS,
  LEGACY_CHECK_LIGHT_IDS,
  TIER2_EXTRA_IDS,
} from "../../scripts/gates/registry";

const ROOT = process.cwd();

interface GateCheckRow {
  id: string;
  script?: string | undefined;
  tiers: string[];
}

const PACKAGE_CHECK_SCRIPTS = [
  "lint:eslint",
  "lint:md",
  "format:check",
  "lint:style",
  "lint:css-unused",
  "lint:types",
  "check:next-typescript",
  "lint:knip",
  "lint:dup",
  "cruise",
  "check:test-assertion-floor",
  "check:bypass-annotations",
  "test:coverage",
  "check:coverage-floor",
  "check:tsdoc",
  "check:content-layout",
  "check:app-routes",
  "check:layout-shell",
  "check:template-routes",
  "check:logic-layout",
  "check:contracts-layout",
  "check:placement-rules",
  "check:frontmatter",
  "audit:localize",
  "audit:design-tokens",
  "build",
  "test:e2e",
] as const;

function asChecks(value: unknown): GateCheckRow[] {
  if (!Array.isArray(value)) {
    throw new Error("CHECKS must be an array");
  }
  return value.map((row) => {
    if (typeof row !== "object" || row === null) {
      throw new Error("invalid check row");
    }
    const record = row as Record<string, unknown>;
    const id = record["id"];
    const tiers = record["tiers"];
    if (typeof id !== "string" || !Array.isArray(tiers)) {
      throw new Error("check row missing id/tiers");
    }
    const script = record["script"];
    return {
      id,
      script: typeof script === "string" ? script : undefined,
      tiers: tiers.filter((t): t is string => typeof t === "string"),
    };
  });
}

describe("gate orchestration registry", () => {
  const checks = asChecks(CHECKS);

  it("assigns every quality package script to at least one tier", () => {
    const assigned = new Set(
      checks
        .map((c) => c.script)
        .filter((s): s is string => typeof s === "string"),
    );
    assigned.add("format");
    assigned.add("lint:css");
    for (const name of PACKAGE_CHECK_SCRIPTS) {
      expect(assigned.has(name), `${name} missing from registry`).toBe(true);
    }
  });

  it("keeps tier 2 as a superset of legacy check:light plus frontmatter and audits", () => {
    const tier2 = new Set(
      checks.filter((c) => c.tiers.includes("2")).map((c) => c.id),
    );
    for (const id of LEGACY_CHECK_LIGHT_IDS) {
      expect(tier2.has(id), `legacy light id ${id} missing from tier 2`).toBe(
        true,
      );
    }
    for (const id of TIER2_EXTRA_IDS) {
      expect(tier2.has(id), `tier2 extra ${id} missing`).toBe(true);
    }
  });

  it("does not point path rules at missing top-level directories", () => {
    const requiredDirs = [
      "src/app",
      "src/logic",
      "src/contracts",
      "src/ui",
      "src/ui/CSS",
      "content",
      "tests",
    ];
    for (const dir of requiredDirs) {
      expect(existsSync(join(ROOT, dir)), `missing ${dir}`).toBe(true);
    }
    expect(
      existsSync(join(ROOT, "src/theme")),
      "dead src/theme must stay absent",
    ).toBe(false);
  });

  it("has no identical command bodies between distinct canonical package scripts", () => {
    const pkg = JSON.parse(
      readFileSync(join(ROOT, "package.json"), "utf8"),
    ) as { scripts: Record<string, string> };
    const canonical = [
      "lint:eslint",
      "format:check",
      "lint:types",
      "cruise",
      "lint:knip",
      "lint:dup",
      "check:frontmatter",
      "audit:localize",
      "audit:design-tokens",
      "build",
      "test:e2e",
      "check:light",
      "check",
    ];
    const bodies = new Map<string, string>();
    for (const name of canonical) {
      const body = pkg.scripts[name];
      expect(body, `missing script ${name}`).toBeTypeOf("string");
      if (body === undefined) continue;
      if (body.startsWith("pnpm run ")) continue;
      if (body.startsWith("tsx scripts/gates/run.ts")) continue;
      const prev = bodies.get(body);
      expect(
        prev,
        `duplicate command body for ${name} and ${prev ?? "unknown"}: ${body}`,
      ).toBeUndefined();
      bodies.set(body, name);
    }
  });

  it("exposes check:light and check as gate runner compositions", () => {
    const pkg = JSON.parse(
      readFileSync(join(ROOT, "package.json"), "utf8"),
    ) as { scripts: Record<string, string> };
    expect(pkg.scripts["check:light"]).toContain("scripts/gates/run.ts");
    expect(pkg.scripts["check"]).toContain("scripts/gates/run.ts");
    expect(pkg.scripts["check:light"]).not.toContain("rm -rf .next");
    expect(pkg.scripts["build"]).toContain("rm -rf .next");
  });

  it("keeps the pre-commit profile fast, static and inside tier 2", () => {
    const tier2 = new Set(
      checks.filter((c) => c.tiers.includes("2")).map((c) => c.id),
    );
    const slow = new Set([
      "build",
      "e2e",
      "test-coverage",
      "coverage-floor",
      "vitest-related",
      "vitest-file",
      "test-audit",
      "next-typescript",
    ]);
    for (const id of COMMIT_CHECK_IDS) {
      expect(
        checks.some((c) => c.id === id),
        `commit id ${id} missing from registry`,
      ).toBe(true);
      expect(tier2.has(id), `commit id ${id} missing from tier 2`).toBe(true);
      expect(slow.has(id), `commit id ${id} is too slow for pre-commit`).toBe(
        false,
      );
    }
    for (const id of ["eslint", "knip", "jscpd"]) {
      expect(
        (COMMIT_CHECK_IDS as readonly string[]).includes(id),
        `${id} must run on commit`,
      ).toBe(true);
    }
  });

  it("wires Husky pre-commit to the fast profile and pre-push to full check", () => {
    const pkg = JSON.parse(
      readFileSync(join(ROOT, "package.json"), "utf8"),
    ) as { scripts: Record<string, string> };
    expect(pkg.scripts["check:pre-commit"]).toContain("--profile=commit");
    const preCommit = readFileSync(join(ROOT, ".husky/pre-commit"), "utf8");
    const prePush = readFileSync(join(ROOT, ".husky/pre-push"), "utf8");
    expect(preCommit).toContain("pnpm run check:pre-commit");
    expect(preCommit).not.toMatch(/pnpm run check\s*$/m);
    expect(prePush).toMatch(/pnpm run check\s*$/m);
  });

  it("tier 0 prettier uses --check and never --write", () => {
    const row = CHECKS.find((c) => c.id === "prettier-check");
    expect(row, "prettier-check missing").toBeDefined();
    expect(row?.tiers).toEqual(["0"]);
    expect(row?.tier0Only).toBe(true);
    expect(row?.fileCommand).toBeTypeOf("function");
    const argv = row?.fileCommand?.(["src/example.ts"]) ?? [];
    expect(argv).toContain("--check");
    expect(argv).not.toContain("--write");
    expect(CHECKS.some((c) => c.id === "prettier-write")).toBe(false);
  });

  it("markdownlint includes README while frontmatter does not", () => {
    const md = CHECKS.find((c) => c.id === "markdownlint");
    const fm = CHECKS.find((c) => c.id === "frontmatter");
    expect(md?.pathMatch("src/logic/README.md")).toBe(true);
    expect(md?.pathMatch("scripts/gates/README.md")).toBe(true);
    expect(fm?.pathMatch("src/logic/README.md")).toBe(false);
    expect(fm?.pathMatch("scripts/gates/README.md")).toBe(false);
    expect(fm?.pathMatch("docs/standards/testing.md")).toBe(true);
  });
});
