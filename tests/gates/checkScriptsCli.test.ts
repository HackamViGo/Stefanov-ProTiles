/**
 * @file CLI entry smoke for layout check scripts (covers main/isCliEntry lines).
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

const CHECK_SCRIPTS = [
  "check-app-routes.ts",
  "check-bypass-annotations.ts",
  "check-content-layout.ts",
  "check-contracts-layout.ts",
  "check-layout-shell.ts",
  "check-logic-layout.ts",
  "check-placement-rules.ts",
  "check-template-routes.ts",
  "validate-frontmatter.ts",
] as const;

describe("check script CLIs", () => {
  it.each(CHECK_SCRIPTS)("%s exits zero on the live tree", (scriptName) => {
    const script = path.join(root, "scripts", scriptName);
    const result = spawnSync("pnpm", ["exec", "tsx", script], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.status, result.stderr).toBe(0);
    expect(result.stderr).toContain(scriptName.replace(".ts", ""));
  });

  // check-coverage-floor CLI requires prior vitest --coverage; assertCoverageFloor is unit-tested instead.
});
