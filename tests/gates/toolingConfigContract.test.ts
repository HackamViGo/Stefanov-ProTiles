/**
 * @file guards lint and format config files stay aligned on shared ignore roots.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const SHARED_LOCAL_IGNORE_ROOTS = [
  ".agent",
  ".artefacts",
  ".cursor",
  ".scratch",
  ".tmp",
  ".USER",
] as const;

function eslintGlobalIgnores(): string[] {
  const eslintSource = readFileSync("eslint.config.mjs", "utf8");
  return [...eslintSource.matchAll(/globalIgnores\(\[([\s\S]*?)\]\)/g)].flatMap(
    (match) =>
      [...(match[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? ""),
  );
}

function jscpdIgnores(): string[] {
  const jscpd = JSON.parse(readFileSync(".jscpd.json", "utf8")) as {
    ignore: string[];
  };
  return jscpd.ignore;
}

function knipConfigSource(): string {
  return readFileSync("knip.jsonc", "utf8");
}

describe("tooling config contract", () => {
  it("eslint globalIgnores includes shared local scratch roots", () => {
    const ignores = eslintGlobalIgnores();
    for (const root of SHARED_LOCAL_IGNORE_ROOTS) {
      expect(
        ignores.some(
          (entry) => entry.startsWith(`${root}/`) || entry === `${root}/**`,
        ),
        `${root} missing from eslint globalIgnores`,
      ).toBe(true);
    }
  });

  it("tsconfig include covers eslint typed product roots", () => {
    const configPath = "tsconfig.json";
    const readResult = ts.readConfigFile(configPath, (path) =>
      readFileSync(path, "utf8"),
    );
    const parsed = ts.parseJsonConfigFileContent(
      readResult.config,
      ts.sys,
      process.cwd(),
    );
    const rawConfig = parsed.raw as { include?: string[] };
    const include = rawConfig.include ?? [];
    const joined = include.join(" ");
    expect(joined).toContain("src/");
    expect(joined).toContain("scripts/");
    expect(joined).toContain("tests/");
    expect(include).toContain("*.config.ts");
  });

  it("jscpd ignore includes the same shared local scratch roots", () => {
    const ignores = jscpdIgnores();
    for (const root of SHARED_LOCAL_IGNORE_ROOTS) {
      expect(
        ignores.some((entry) => entry.includes(root)),
        `${root} missing from .jscpd.json ignore`,
      ).toBe(true);
    }
  });

  it("knip has no issue suppressions", () => {
    const knip = knipConfigSource();
    expect(knip).not.toMatch(/ignoreIssues/);
    expect(knip).toMatch(/"ignore":\s*\[\s*\]/);
  });
});
