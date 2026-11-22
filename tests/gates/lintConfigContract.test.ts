/**
 * @file Locks live tooling thresholds/severity so tests cannot stay green while gates are soft.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const ROOT = process.cwd();

function readJson(rel: string): unknown {
  return JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
}

function readText(rel: string): string {
  return readFileSync(join(ROOT, rel), "utf8");
}

describe("lint config contract", () => {
  it("locks tsconfig strict flags and include/exclude", () => {
    const readResult = ts.readConfigFile("tsconfig.json", (p) =>
      readFileSync(p, "utf8"),
    );
    const parsed = ts.parseJsonConfigFileContent(
      readResult.config,
      ts.sys,
      ROOT,
    );
    const opts = parsed.options;
    expect(opts.strict).toBe(true);
    expect(opts.noUncheckedIndexedAccess).toBe(true);
    expect(opts.exactOptionalPropertyTypes).toBe(true);
    expect(opts.noPropertyAccessFromIndexSignature).toBe(true);
    expect(opts.verbatimModuleSyntax).toBe(true);
    expect(opts.noImplicitReturns).toBe(true);
    expect(opts.noImplicitOverride).toBe(true);
    expect(opts.noFallthroughCasesInSwitch).toBe(true);
    expect(opts.allowJs).toBe(false);
    expect(opts.skipLibCheck).toBe(true);
    const raw = parsed.raw as { include?: string[]; exclude?: string[] };
    const include = (raw.include ?? []).join(" ");
    expect(include).toContain("src");
    expect(include).toContain("scripts");
    expect(include).toContain("tests");
    expect(raw.include ?? []).toContain("*.config.ts");
    expect(raw.exclude).toEqual(["node_modules"]);
  });

  it("locks jscpd to minLines 3 / minTokens 60 / threshold 0", () => {
    const jscpd = readJson(".jscpd.json") as Record<string, unknown>;
    expect(jscpd["minLines"]).toBe(3);
    expect(jscpd["minTokens"]).toBe(60);
    expect(jscpd["threshold"]).toBe(0);
    expect(jscpd["mode"]).toBe("strict");
    // Dangerous weakenings must stay absent (owner-owned file; agent never edits).
    for (const key of [
      "maxLines",
      "maxSize",
      "thresholdPerFormat",
      "blame",
    ] as const) {
      expect(jscpd[key], key).toBeUndefined();
    }
    const allowed = new Set([
      "threshold",
      "exitCode",
      "mode",
      "reporters",
      "minLines",
      "minTokens",
      "ignore",
      "pattern",
      "absolute",
      "gitignore",
      // Present live as unknown field; owner-owned — do not fail (RISK note).
      "ignoreComments",
    ]);
    for (const key of Object.keys(jscpd)) {
      expect(allowed.has(key), `unknown jscpd key: ${key}`).toBe(true);
    }
  });

  it("forbids top-level markdownlint MDxxx false and locks MD013 options", () => {
    const md = readJson(".markdownlint.json") as Record<string, unknown>;
    for (const [key, value] of Object.entries(md)) {
      if (/^MD\d+$/i.test(key)) {
        expect(value, `${key} must not be false`).not.toBe(false);
      }
    }
    const md013 = md["MD013"];
    expect(md013).toEqual({
      tables: false,
      code_blocks: false,
      headings: false,
    });
  });

  it("locks package scripts to --max-warnings 0 and all/check:full aliases", () => {
    const pkg = readJson("package.json") as {
      scripts: Record<string, string>;
    };
    for (const [name, cmd] of Object.entries(pkg.scripts)) {
      // Only scripts that invoke the binary directly (not `pnpm run` aliases).
      if (/\beslint\b/.test(cmd) && !cmd.includes("pnpm run")) {
        expect(cmd, name).toMatch(/--max-warnings\s+0/);
      }
      if (/\bstylelint\b/.test(cmd) && !cmd.includes("pnpm run")) {
        expect(cmd, name).toMatch(/--max-warnings\s+0/);
      }
    }
    expect(pkg.scripts["all"]).toBe("pnpm run check");
    expect(pkg.scripts["check:full"]).toBe("pnpm run check");
  });

  it("locks coverage floors at 75 without raising in this work", () => {
    const policy = readJson("coverage-policy.json") as {
      floorPercent: number;
      scriptFloorPercent: number;
    };
    expect(policy.floorPercent).toBe(75);
    expect(policy.scriptFloorPercent).toBe(75);
  });

  it("locks knip ignore to empty array (entry narrowing deferred)", () => {
    const knip = readText("knip.jsonc");
    expect(knip).toMatch(/"ignore"\s*:\s*\[\s*\]/);
    // Step 1 STOP: do not narrow knip entry until owner YES on public API path.
  });

  it("requires CI quality gate to call pnpm run check with fetch-depth 0", () => {
    const yml = readText(".github/workflows/quality-gate.yml");
    expect(yml).toMatch(/name:\s*Quality gate\b/);
    expect(yml).toMatch(/run:\s*pnpm run check\b/);
    expect(yml).not.toMatch(
      /run:\s*pnpm exec tsx scripts\/gates\/run\.ts --tier=2/,
    );
    expect(yml).toMatch(/fetch-depth:\s*0/);
    expect(yml).toMatch(/node-version-file:\s*["']?\.nvmrc["']?/);
    expect(yml).not.toMatch(/uses:\s*actions\/checkout@v\d/);
    expect(yml).not.toMatch(/uses:\s*actions\/setup-node@v\d/);
    expect(yml).not.toMatch(/uses:\s*pnpm\/action-setup@v\d/);
    expect(yml).toMatch(/actions\/checkout@[0-9a-f]{40}/);
    expect(yml).toMatch(/actions\/setup-node@[0-9a-f]{40}/);
    expect(yml).toMatch(/pnpm\/action-setup@[0-9a-f]{40}/);
    expect(yml).not.toMatch(/continue-on-error:\s*true/);
    expect(yml).not.toMatch(/if:\s*false\b/);
    expect(yml).not.toMatch(/paths-ignore:/);
    expect(yml).not.toMatch(/pull_request_target:/);
  });

  it("locks dependency-cruiser severity to error and scopes src/tests/scripts", () => {
    const cruise = readText(".dependency-cruiser.cjs");
    expect(cruise).toMatch(
      /severity:\s*["']error["']|const SEV\s*=\s*["']error["']/,
    );
    expect(cruise).toMatch(/tests\//);
    expect(cruise).toMatch(/scripts\//);
    const pkg = readJson("package.json") as { scripts: Record<string, string> };
    expect(pkg.scripts["cruise"]).toMatch(/\bsrc\b/);
    expect(pkg.scripts["cruise"]).toMatch(/\btests\b/);
    expect(pkg.scripts["cruise"]).toMatch(/\bscripts\b/);
  });

  it("forbids project code from importing .cursor and keeps it in the cruiser graph", () => {
    const cruise = readText(".dependency-cruiser.cjs");
    expect(cruise).toMatch(/name:\s*["']no-imports-from-cursor["']/);
    expect(cruise).toMatch(/to:\s*\{\s*path:\s*["']\^\\\\\.cursor\/["']\s*\}/);
    expect(cruise).toMatch(/includeOnly:\s*\n?\s*["'][^"']*\\\\\.cursor\//);
  });

  it("forbids skill blueprints from importing product src or content", () => {
    const cruise = readText(".dependency-cruiser.cjs");
    expect(cruise).toMatch(/name:\s*["']no-skill-imports-from-product["']/);
    expect(cruise).toMatch(
      /from:\s*\{\s*path:\s*["']\^\\\\\.cursor\/skills\/frontend\/["']\s*\}/,
    );
  });

  it("rejects duplicate JSON object keys in locked config files", () => {
    for (const rel of [
      ".jscpd.json",
      ".markdownlint.json",
      "coverage-policy.json",
      "vercel.json",
    ] as const) {
      const text = readText(rel);
      const keys: string[] = [];
      const re = /"([^"\\]+)"\s*:/g;
      let match: RegExpExecArray | null;
      while ((match = re.exec(text)) !== null) {
        const key = match[1];
        if (key === undefined) continue;
        // Only check top-level-ish duplicates by counting exact key occurrences
        // at the same nesting heuristic: simple guard for copy-paste dup keys.
        keys.push(key);
      }
      const counts = new Map<string, number>();
      for (const key of keys) {
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      // Top-level keys that must be unique in these small configs.
      for (const key of [
        "minLines",
        "minTokens",
        "threshold",
        "buildCommand",
        "floorPercent",
        "default",
      ]) {
        const n = counts.get(key) ?? 0;
        expect(n, `${rel} duplicate ${key}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("locks vercel.json buildCommand to pnpm run build only", () => {
    const vercel = readJson("vercel.json") as { buildCommand?: string };
    expect(vercel.buildCommand).toBe("pnpm run build");
  });

  it("exposes new tier-2 helper scripts without wiring github-protection into check", () => {
    const pkg = readJson("package.json") as { scripts: Record<string, string> };
    for (const name of [
      "check:secrets",
      "check:editorconfig",
      "check:json-parse",
      "check:actionlint",
      "check:commitlint",
      "check:github-protection",
    ] as const) {
      expect(pkg.scripts[name], name).toBeTypeOf("string");
    }
    expect(pkg.scripts["check"]).toBe("tsx scripts/gates/run.ts --tier=2");
    expect(pkg.scripts["check"]).not.toContain("github-protection");
    expect(pkg.scripts["cruise"]).toMatch(/tests/);
    expect(pkg.scripts["cruise"]).toMatch(/scripts/);
  });
});
