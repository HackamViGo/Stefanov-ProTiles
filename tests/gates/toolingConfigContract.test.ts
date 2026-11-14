/**
 * @file guards lint and format config files stay aligned on shared ignore roots.
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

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

  it("package.json direct dependencies use exact version pins", () => {
    const pkg = JSON.parse(
      readFileSync(join(REPO_ROOT, "package.json"), "utf8"),
    ) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const merged = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const [name, version] of Object.entries(merged)) {
      expect(
        version.startsWith("^") || version.startsWith("~"),
        `${name} uses range prefix "${version}"`,
      ).toBe(false);
    }
  });

  it("pnpm audit --prod reports no known vulnerabilities", () => {
    const output = (() => {
      try {
        return execFileSync("pnpm", ["audit", "--prod", "--json"], {
          cwd: REPO_ROOT,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        });
      } catch (error) {
        const failed = error as NodeJS.ErrnoException & { stdout?: string };
        if (typeof failed.stdout === "string" && failed.stdout.trim() !== "") {
          return failed.stdout;
        }
        throw error;
      }
    })();
    const report = JSON.parse(output) as {
      metadata?: { vulnerabilities?: { total?: number } };
    };
    expect(report.metadata?.vulnerabilities?.total ?? 0).toBe(0);
  });

  it("production dependency licenses are permissive (MIT-family)", () => {
    const output = execFileSync(
      "pnpm",
      ["licenses", "list", "--prod", "--json"],
      {
        cwd: REPO_ROOT,
        encoding: "utf8",
      },
    );
    const licenses = JSON.parse(output) as Record<
      string,
      { versions: string[]; license: string }[]
    >;
    const allowed = new Set([
      "MIT",
      "ISC",
      "0BSD",
      "BSD-2-Clause",
      "BSD-3-Clause",
      "Apache-2.0",
      "CC-BY-4.0",
      "CC0-1.0",
      "Unlicense",
      "LGPL-3.0-or-later",
    ]);
    for (const [pkgName, entries] of Object.entries(licenses)) {
      for (const entry of entries) {
        expect(allowed.has(entry.license.trim()), pkgName).toBe(true);
      }
    }
  });
});
