/**
 * @file Fixtures for strict JSON / JSONC parse gate.
 */

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { assertJsonParse } from "../../scripts/check-json-parse";
import { gitInitTempRepo } from "./gitTempRepoHarness";

describe("check-json-parse", () => {
  it("accepts tracked strict JSON", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "json-parse-ok-"));
    writeFileSync(join(repoRoot, "ok.json"), '{"a":1}\n');
    gitInitTempRepo(repoRoot);
    expect(() => {
      assertJsonParse(repoRoot);
    }).not.toThrow();
  });

  it("accepts JSONC comments, escapes, and trailing commas", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "json-parse-jsonc-"));
    writeFileSync(
      join(repoRoot, "notes.jsonc"),
      `{
  // line comment
  "path": "C:\\\\temp",
  "nested": /* block */ { "ok": true, },
}\n`,
    );
    writeFileSync(
      join(repoRoot, "tsconfig.build.json"),
      '{ "extends": "./tsconfig.json", }\n',
    );
    gitInitTempRepo(repoRoot);
    expect(() => {
      assertJsonParse(repoRoot);
    }).not.toThrow();
  });

  it("rejects invalid tracked JSON", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "json-parse-bad-"));
    writeFileSync(join(repoRoot, "bad.json"), "{not-json\n");
    gitInitTempRepo(repoRoot);
    expect(() => {
      assertJsonParse(repoRoot);
    }).toThrow(/parse failures/);
  });

  it("fails when git ls-files cannot run", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "json-parse-nongit-"));
    expect(() => {
      assertJsonParse(repoRoot);
    }).toThrow(/git ls-files failed/);
  });
});
