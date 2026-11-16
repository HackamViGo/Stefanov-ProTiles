/**
 * @file CLI entry smoke for layout check scripts (covers main/isCliEntry lines).
 */

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
  "check-test-assertion-floor.ts",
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
    const stderrMarker = scriptName.replace(".ts", "");
    expect(result.stderr).toContain(stderrMarker);
  });

  it("check-contracts-layout.ts exits non-zero when src/contracts is missing", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "contracts-cli-fail-"));
    const script = path.join(root, "scripts", "check-contracts-layout.ts");
    const tsxCli = createRequire(import.meta.url).resolve("tsx/cli");
    const result = spawnSync(process.execPath, [tsxCli, script], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/missing src\/contracts/);
  });

  // check-coverage-floor CLI requires prior vitest --coverage; assertCoverageFloor is unit-tested instead.
});
