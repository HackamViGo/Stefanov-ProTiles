/**
 * @file guards docs/standards/tech-stack.md pin table vs package.json and .nvmrc.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = process.cwd();

/** Package name in package.json → label used in the tech-stack pin table. */
const TABLE_PACKAGE_PINS: ReadonlyArray<{
  label: string;
  packageName: string;
}> = [
  { label: "Next", packageName: "next" },
  { label: "React", packageName: "react" },
  { label: "React DOM", packageName: "react-dom" },
  { label: "TypeScript", packageName: "typescript" },
  { label: "Tailwind CSS", packageName: "tailwindcss" },
  { label: "Stylelint", packageName: "stylelint" },
  { label: "ESLint", packageName: "eslint" },
  { label: "Knip", packageName: "knip" },
  { label: "jscpd", packageName: "jscpd" },
  { label: "Vitest", packageName: "vitest" },
  { label: "Playwright", packageName: "@playwright/test" },
  { label: "image-size", packageName: "image-size" },
  { label: "motion", packageName: "motion" },
];

function readTechStack(): string {
  return readFileSync(join(REPO_ROOT, "docs/standards/tech-stack.md"), "utf8");
}

function pinVersionForLabel(markdown: string, label: string): string | null {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\|\\s*${escaped}\\s*\\|\\s*\`([^\\\`]+)\``, "m");
  const match = markdown.match(re);
  return match?.[1]?.trim() ?? null;
}

describe("tech-stack.md pin table drift", () => {
  it("matches package.json dependency pins for every table package row", () => {
    const markdown = readTechStack();
    const pkg = JSON.parse(
      readFileSync(join(REPO_ROOT, "package.json"), "utf8"),
    ) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const merged = { ...pkg.dependencies, ...pkg.devDependencies };
    const mismatches: string[] = [];

    for (const { label, packageName } of TABLE_PACKAGE_PINS) {
      const documented = pinVersionForLabel(markdown, label);
      const actual = merged[packageName];
      expect(documented, `missing pin row for ${label}`).not.toBeNull();
      expect(
        actual,
        `missing package.json entry for ${packageName}`,
      ).toBeDefined();
      if (documented === null || actual === undefined) {
        continue;
      }
      if (documented !== actual) {
        mismatches.push(
          `${label} (${packageName}): tech-stack=${documented} package.json=${actual}`,
        );
      }
    }

    expect(
      mismatches,
      `sync docs/standards/tech-stack.md pin table:\n${mismatches.join("\n")}`,
    ).toEqual([]);
  });

  it("matches Node / pnpm engines, packageManager, and .nvmrc", () => {
    const markdown = readTechStack();
    const pkg = JSON.parse(
      readFileSync(join(REPO_ROOT, "package.json"), "utf8"),
    ) as {
      packageManager?: string;
      engines?: { node?: string; pnpm?: string };
    };
    const nvmrc = readFileSync(join(REPO_ROOT, ".nvmrc"), "utf8").trim();

    const nodePin = pinVersionForLabel(markdown, "Node");
    const pnpmPin = pinVersionForLabel(markdown, "pnpm");
    expect(nodePin).toBe(nvmrc);
    expect(nodePin).not.toBeNull();
    expect(pnpmPin).not.toBeNull();
    if (nodePin === null || pnpmPin === null) {
      return;
    }
    expect(pkg.packageManager).toBe(`pnpm@${pnpmPin}`);
    expect(pkg.engines?.node).toContain(nodePin);
    expect(pkg.engines?.pnpm).toContain(pnpmPin);

    expect(markdown).toContain(`\`packageManager\` is \`pnpm@${pnpmPin}\``);
    expect(markdown).toContain(`.nvmrc\` is \`${nvmrc}\``);
  });
});
