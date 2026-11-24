/**
 * @file calculator folder caps and the molecule component boundary.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const MOLECULE_ROOT = join(
  "src",
  "ui",
  "components",
  "molecules",
  "calculator",
);

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

function moleculeTsxImports(file: string): string[] {
  const text = readFileSync(file, "utf8");
  const specs = [...text.matchAll(/from\s+["'](\.[^"']+)["']/g)].map(
    (match) => match[1] ?? "",
  );
  return specs.filter((spec) => {
    const base = join(dirname(file), spec);
    const tsx = existsSync(`${base}.tsx`)
      ? `${base}.tsx`
      : existsSync(join(base, "index.tsx"))
        ? join(base, "index.tsx")
        : "";
    return tsx.startsWith(MOLECULE_ROOT);
  });
}

describe("calculator stack limits", () => {
  it("keeps JSX out of calculator hooks", () => {
    const hookRoot = join("src", "ui", "hooks", "calculator");
    const jsxHooks = walk(hookRoot).filter((file) => file.endsWith(".tsx"));
    expect(jsxHooks).toEqual([]);
  });

  it("sets calculator molecule and hook file caps to 200", () => {
    const eslint = readFileSync("eslint.config.mjs", "utf8");
    const standard = readFileSync(
      join("docs", "standards", "eslint-size-limits.md"),
      "utf8",
    );
    expect(eslint).toContain(
      'size(["src/ui/hooks/calculator/**/*.{ts,tsx}"], 200)',
    );
    expect(eslint).toContain(
      'size(["src/ui/components/molecules/calculator/**/*.{ts,tsx}"], 200)',
    );
    expect(eslint).toContain(
      'size(["src/ui/components/organisms/calculator/**/*.{ts,tsx}"], 130)',
    );
    expect(eslint).toContain(
      'size(["src/ui/components/molecules/**/*.{ts,tsx}"], 100)',
    );
    expect(standard).toContain(
      "| `src/ui/hooks/calculator/**`                | 200",
    );
    expect(standard).toContain(
      "| `src/ui/components/molecules/calculator/**` | 200",
    );
    expect(standard).toContain(
      "| `src/ui/components/organisms/calculator/**` | 130",
    );
  });

  it("forbids a calculator molecule from importing another molecule component", () => {
    const cruise = readFileSync(".dependency-cruiser.cjs", "utf8");
    expect(cruise).toContain("calculator-molecules-no-molecule-tsx");
    const violations = walk(MOLECULE_ROOT)
      .filter((file) => file.endsWith(".ts") || file.endsWith(".tsx"))
      .flatMap((file) =>
        moleculeTsxImports(file).map((spec) => `${file} -> ${spec}`),
      );
    expect(violations).toEqual([]);
  });
});
