/**
 * @file Smoke test that check-tsdoc loads tsdoc-tags.yaml and passes on a clean tree.
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");

describe("check-tsdoc", () => {
  it("loads tsdoc-tags.yaml and exits zero when the tree conforms", () => {
    const result = spawnSync("node", [script], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result.status).toBe(0);
    expect(result.stderr).toContain("check-tsdoc: 0 failure(s)");
  });
});
