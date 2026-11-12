/**
 * @file setup runbook links to repo-root files use `../../`, not `../`.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SETUP_RUNBOOK = "docs/runbooks/setup.md";
const DEPLOYMENT_RUNBOOK = "docs/runbooks/deployment.md";

/** Paths that must resolve from `docs/runbooks/setup.md` after link fixes. */
const ROOT_TARGETS = [
  "../../.nvmrc",
  "../../.env.example",
  "../../src/env.d.ts",
  "../../.prettierrc.json",
  "../../src/app/layout.tsx",
  "../../ARCHITECTURE.md",
] as const;

function markdownHrefPaths(markdown: string): string[] {
  const paths: string[] = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(markdown)) !== null) {
    const href = match[1]?.trim() ?? "";
    if (href.startsWith("http://") || href.startsWith("https://")) continue;
    if (href.startsWith("#")) continue;
    paths.push(href.split("#")[0] ?? href);
  }
  return paths;
}

describe("setup runbook link hygiene", () => {
  it("does not link repo-root assets with a single parent hop", () => {
    const source = readFileSync(SETUP_RUNBOOK, "utf8");
    const bad = markdownHrefPaths(source).filter((href) =>
      /^(\.\.\/)(\.nvmrc|\.env\.example|\.prettierrc\.json|ARCHITECTURE\.md|src\/)/.test(
        href,
      ),
    );
    expect(
      bad,
      `fix to ../../ for repo-root targets: ${bad.join(", ")}`,
    ).toEqual([]);
  });

  it("resolves required repo-root link targets from docs/runbooks/", () => {
    const base = dirname(SETUP_RUNBOOK);
    for (const rel of ROOT_TARGETS) {
      const abs = resolve(base, rel);
      expect(
        existsSync(abs),
        `missing target for ${rel} (resolved ${abs})`,
      ).toBe(true);
    }
  });

  it("does not markdown-link to .vscode/ (editor config is local-only)", () => {
    const source = readFileSync(SETUP_RUNBOOK, "utf8");
    expect(source).not.toMatch(/\]\([^)]*\.vscode\//);
  });

  it("deployment runbook links .env.example at repo root", () => {
    const source = readFileSync(DEPLOYMENT_RUNBOOK, "utf8");
    expect(source).toMatch(/\]\(\.\.\/\.\.\/\.env\.example\)/);
    expect(source).not.toMatch(/\]\(\.\.\/\.env\.example\)/);
  });
});
