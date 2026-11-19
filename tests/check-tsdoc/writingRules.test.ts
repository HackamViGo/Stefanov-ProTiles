/**
 * @file asserts writing_rules from tsdoc-tags.yaml fail the gate on violations.
 */

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");
const fixtureRel = "tests/check-tsdoc/bad-writing-fixture.ts";

const FIXTURE_BODY = `
/**
 * Fixture export for writing_rules gate.
 *
 * @returns The panel atom.
 */
export function badWritingFixture(): null {
  return null;
}
`;

describe("check-tsdoc writing_rules", () => {
  it("exits 1 when @returns uses atomic-design boilerplate", () => {
    const probeRoot = mkdtempSync(path.join(tmpdir(), "check-tsdoc-wr-"));
    try {
      mkdirSync(path.join(probeRoot, "tests/check-tsdoc"), { recursive: true });
      mkdirSync(path.join(probeRoot, "docs/schemas"), { recursive: true });
      mkdirSync(path.join(probeRoot, "scripts"), { recursive: true });
      mkdirSync(path.join(probeRoot, "src"), { recursive: true });
      cpSync(
        path.join(root, "project.config.json"),
        path.join(probeRoot, "project.config.json"),
      );
      cpSync(
        path.join(root, "docs/schemas/tsdoc-tags.yaml"),
        path.join(probeRoot, "docs/schemas/tsdoc-tags.yaml"),
      );
      const fileHeader =
        "/**" + " @file Fixture for writing_rules negative test. */\n";
      writeFileSync(
        path.join(probeRoot, fixtureRel),
        fileHeader + FIXTURE_BODY,
      );

      const result = spawnSync("node", [script], {
        cwd: root,
        encoding: "utf8",
        env: {
          ...process.env,
          CHECK_TSDOC_ROOT: probeRoot,
          CHECK_TSDOC_PATHS: fixtureRel,
        },
      });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain(
        "writing rule returns-atomic-design-boilerplate",
      );
    } finally {
      rmSync(probeRoot, { recursive: true, force: true });
    }
  });
});
