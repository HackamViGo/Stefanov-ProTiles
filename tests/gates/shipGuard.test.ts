/**
 * @file gate: ship/git dangerous command patterns (CLI).
 */

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const guard = join(root, "scripts/cursor-hooks/terminal-git-guard.mjs");

function check(line: string): number {
  const result = spawnSync(process.execPath, [guard, "--check", line], {
    encoding: "utf8",
  });
  return result.status ?? 1;
}

describe("ship guard patterns", () => {
  it("blocks git commit --no-verify", () => {
    expect(check("git commit -m x --no-verify")).toBe(1);
  });

  it("allows normal git status", () => {
    expect(check("git status")).toBe(0);
  });

  it("blocks force push", () => {
    expect(check("git push origin main --force")).toBe(1);
  });

  it("blocks vercel --prod even when pnpm run check appears in the line", () => {
    expect(check("pnpm run check && vercel --prod")).toBe(1);
    expect(check("npx vercel --force")).toBe(1);
    expect(check("pnpm dlx vercel --target=production")).toBe(1);
  });
});
