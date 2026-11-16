/**
 * @file Fixtures for EditorConfig checker (tab / odd indent / missing newline).
 */

import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { scanEditorConfig } from "../../scripts/editorconfig-check/check-editorconfig";

function gitInit(repoRoot: string): void {
  spawnSync("git", ["init"], { cwd: repoRoot, encoding: "utf8" });
  spawnSync("git", ["add", "-A"], { cwd: repoRoot, encoding: "utf8" });
}

describe("editorconfig check", () => {
  it("flags a tab indent in a tracked ts file", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "ec-tab-"));
    writeFileSync(join(repoRoot, "bad.ts"), "\texport {};\n");
    gitInit(repoRoot);
    expect(
      scanEditorConfig(repoRoot).some((f) => f.reason.includes("tab")),
    ).toBe(true);
  });

  it("ignores JSDoc star continuation lines for indent multiples", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "ec-jsdoc-"));
    writeFileSync(
      join(repoRoot, "ok.ts"),
      "/**\n * @file example\n */\nexport {};\n",
    );
    gitInit(repoRoot);
    expect(scanEditorConfig(repoRoot)).toEqual([]);
  });

  it("flags missing final newline", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "ec-nl-"));
    writeFileSync(join(repoRoot, "bad.ts"), "export {};");
    gitInit(repoRoot);
    expect(
      scanEditorConfig(repoRoot).some((f) =>
        f.reason.includes("final newline"),
      ),
    ).toBe(true);
  });
});
