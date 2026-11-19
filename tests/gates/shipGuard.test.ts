/**
 * @file gate: ship/git dangerous command patterns (CLI).
 */

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const guard = join(root, ".cursor/hooks/terminal-git-guard.mjs");

function check(line: string): number {
  const result = spawnSync(process.execPath, [guard, "--check", line], {
    encoding: "utf8",
  });
  return result.status ?? 1;
}

/** Build a shell line without embedding bypass tokens as contiguous source text. */
function argvLine(parts: string[]): string {
  return parts.join(" ");
}

describe("ship guard patterns", () => {
  it("allows rg -n pre-commit (no false positive on substring commit)", () => {
    expect(check(argvLine(["rg", "-n", "pre-commit"]))).toBe(0);
    expect(check(argvLine(["rg", "-n", "check:commit"]))).toBe(0);
    expect(
      check(
        `${argvLine(["git", "status"])}; ${argvLine(["rg", "-n", "pre-commit"])}`,
      ),
    ).toBe(0);
  });

  it("allows normal git status", () => {
    expect(check(argvLine(["git", "status"]))).toBe(0);
  });

  it("blocks git commit with --no-verify", () => {
    expect(check(argvLine(["git", "commit", "-m", "x", "--no-verify"]))).toBe(
      1,
    );
  });

  it("blocks git commit with short -n", () => {
    expect(check(argvLine(["git", "commit", "-n", "-m", "x"]))).toBe(1);
  });

  it("blocks force push", () => {
    expect(check(argvLine(["git", "push", "origin", "main", "--force"]))).toBe(
      1,
    );
  });

  it("blocks cursor hook installer commands", () => {
    expect(check("pnpm run hooks:install")).toBe(1);
    expect(
      check("node scripts/archive/cursor-hooks/install-cursor-hooks.mjs"),
    ).toBe(1);
  });

  it("blocks vercel --prod even when pnpm run check appears in the line", () => {
    expect(check("pnpm run check && vercel --prod")).toBe(1);
    expect(check("npx vercel --force")).toBe(1);
    expect(check("pnpm dlx vercel --target=production")).toBe(1);
  });
});
