/**
 * @file audit gates for local-only paths listed in .gitignore.
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Repo roots that must stay out of git (see root .gitignore). */
const LOCAL_ONLY_DIRS = [
  ".agent/",
  ".agents/",
  ".artefacts/",
  ".scratch/",
  ".tmp/",
  ".USER/",
  ".vercel/",
  ".vscode/",
  "coverage/",
  "docs/plan/archive/",
] as const;

describe("gitignore policy", () => {
  it("lists local-only trees in .gitignore", () => {
    const gitignore = readFileSync(".gitignore", "utf8");
    expect(gitignore, "missing skills-lock.json").toMatch(
      /^skills-lock\.json$/m,
    );
    for (const dir of LOCAL_ONLY_DIRS) {
      const escaped = dir.replace(/\//g, "\\/");
      expect(gitignore, `missing ${dir}`).toMatch(
        new RegExp(`^${escaped}`, "m"),
      );
    }
  });

  it("does not track paths under local-only trees", () => {
    for (const dir of LOCAL_ONLY_DIRS) {
      const tracked = execSync(`git ls-files ${dir}`, {
        encoding: "utf8",
      }).trim();
      expect(tracked, `tracked under ${dir}`).toBe("");
    }
  });

  it("tracks only Cursor hooks and frontend skills under .cursor/", () => {
    const gitignore = readFileSync(".gitignore", "utf8");
    expect(gitignore).toMatch(/^\.cursor\/\*$/m);
    expect(gitignore).toMatch(/^!\.cursor\/hooks\.json$/m);
    expect(gitignore).toMatch(/^!\.cursor\/hooks\/$/m);
    expect(gitignore).toMatch(/^!\.cursor\/skills\/frontend\/$/m);

    const tracked = execSync("git ls-files .cursor/", {
      encoding: "utf8",
    })
      .trim()
      .split("\n")
      .filter((line) => line.length > 0);

    expect(tracked.length).toBeGreaterThan(0);
    for (const path of tracked) {
      expect(
        path === ".cursor/hooks.json" ||
          path.startsWith(".cursor/hooks/") ||
          path.startsWith(".cursor/skills/frontend/"),
        path,
      ).toBe(true);
    }
  });
});
