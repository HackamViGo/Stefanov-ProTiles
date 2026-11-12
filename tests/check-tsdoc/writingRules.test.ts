/**
 * @file asserts writing_rules from tsdoc-tags.yaml fail the gate on violations.
 */

import { spawnSync } from "node:child_process";
import { unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");
const fixtureRel = "tests/check-tsdoc/bad-writing-fixture.ts";
const fixtureAbs = path.join(root, fixtureRel);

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
    const fileHeader =
      "/**" + " @file Fixture for writing_rules negative test. */\n";
    writeFileSync(fixtureAbs, fileHeader + FIXTURE_BODY);
    try {
      const result = spawnSync("node", [script], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, CHECK_TSDOC_PATHS: fixtureRel },
      });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain(
        "writing rule returns-atomic-design-boilerplate",
      );
    } finally {
      unlinkSync(fixtureAbs);
    }
  });
});
