/**
 * @file gate: agent safeguard path patterns must cover remediation paths.
 */

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const safeguardModule = pathToFileURL(
  join(root, "scripts/cursor-hooks/agent-safeguard-paths.mjs"),
).href;

const EXPECTED_PATHS = [
  "package.json",
  "scripts/validate-frontmatter.ts",
  "docs/schemas/tsdoc-tags.yaml",
  "scripts/css-audit/check-unused.mjs",
  "scripts/content-audit/scanContentReferences.ts",
  "tsconfig.json",
  "stylelint.config.mjs",
  ".prettierrc.json",
  "scripts/gates/registry.ts",
  "scripts/cursor-hooks/ship-guard-lib.mjs",
] as const;

function matchLabel(repoPath: string): string | null {
  const script = [
    `import { matchSafeguardPath } from ${JSON.stringify(safeguardModule)};`,
    `const label = matchSafeguardPath(${JSON.stringify(repoPath)});`,
    `console.log(label === null ? "null" : label);`,
  ].join("\n");
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", script],
    { cwd: root, encoding: "utf8" },
  );
  expect(result.status, result.stderr || "matchLabel node failed").toBe(0);
  const out = result.stdout.trim();
  return out === "null" ? null : out;
}

function requiredPaths(): string[] | null {
  const script = [
    `import * as mod from ${JSON.stringify(safeguardModule)};`,
    `if (!Object.prototype.hasOwnProperty.call(mod, "REQUIRED_SAFEGUARD_PATHS")) {`,
    `  console.log("MISSING");`,
    `} else {`,
    `  console.log(JSON.stringify(mod.REQUIRED_SAFEGUARD_PATHS));`,
    `}`,
  ].join("\n");
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", script],
    { cwd: root, encoding: "utf8" },
  );
  expect(result.status, result.stderr || "requiredPaths node failed").toBe(0);
  const out = result.stdout.trim();
  if (out === "MISSING") {
    return null;
  }
  return JSON.parse(out) as string[];
}

describe("safeguard path patterns", () => {
  it("REQUIRED_SAFEGUARD_PATHS lists every remediation path", () => {
    const paths = requiredPaths();
    expect(
      paths,
      "REQUIRED_SAFEGUARD_PATHS missing in agent-safeguard-paths.mjs (owner action 010)",
    ).not.toBeNull();
    for (const repoPath of EXPECTED_PATHS) {
      expect(
        paths,
        `missing ${repoPath} in REQUIRED_SAFEGUARD_PATHS`,
      ).toContain(repoPath);
    }
  });

  it.each([...EXPECTED_PATHS])(
    "matchSafeguardPath(%s) is protected",
    (repoPath) => {
      expect(matchLabel(repoPath)).not.toBeNull();
    },
  );

  it("eslint.config.mjs control remains protected", () => {
    expect(matchLabel("eslint.config.mjs")).not.toBeNull();
  });
});
