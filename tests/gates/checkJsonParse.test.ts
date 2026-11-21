/**
 * @file Fixtures for strict JSON / JSONC parse gate.
 */

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { makeTempDir } from "../helpers/tempDir";

import { assertJsonParse } from "../../scripts/check-json-parse";
import { gitInitTempRepo } from "./gitTempRepoHarness";

describe("check-json-parse", () => {
  it("accepts tracked strict JSON", () => {
    const repoRoot = makeTempDir("json-parse-ok-");
    writeFileSync(join(repoRoot, "ok.json"), '{"a":1}\n');
    gitInitTempRepo(repoRoot);
    expect(() => {
      assertJsonParse(repoRoot);
    }).not.toThrow();
  });

  it("accepts JSONC comments, escapes, and trailing commas", () => {
    const repoRoot = makeTempDir("json-parse-jsonc-");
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
    const repoRoot = makeTempDir("json-parse-bad-");
    writeFileSync(join(repoRoot, "bad.json"), "{not-json\n");
    gitInitTempRepo(repoRoot);
    expect(() => {
      assertJsonParse(repoRoot);
    }).toThrow(/parse failures/);
  });

  it("fails when git ls-files cannot run", () => {
    const repoRoot = makeTempDir("json-parse-nongit-");
    const prevGitDir = process.env["GIT_DIR"];
    const prevGitWorkTree = process.env["GIT_WORK_TREE"];
    process.env["GIT_DIR"] = join(repoRoot, ".git");
    process.env["GIT_WORK_TREE"] = repoRoot;
    try {
      expect(() => {
        assertJsonParse(repoRoot);
      }).toThrow(/git ls-files failed/);
    } finally {
      if (prevGitDir === undefined) {
        delete process.env["GIT_DIR"];
      } else {
        process.env["GIT_DIR"] = prevGitDir;
      }
      if (prevGitWorkTree === undefined) {
        delete process.env["GIT_WORK_TREE"];
      } else {
        process.env["GIT_WORK_TREE"] = prevGitWorkTree;
      }
    }
  });
});
