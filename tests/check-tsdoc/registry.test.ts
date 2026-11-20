/**
 * @file Smoke test that check-tsdoc loads tsdoc-tags.yaml and passes on a clean tree.
 */

import { describe, expect, it } from "vitest";

import { runCheckTsdoc } from "./checkTsdocSpawn";

describe("check-tsdoc", () => {
  it("loads tsdoc-tags.yaml and exits zero when the tree conforms", () => {
    const result = runCheckTsdoc();
    expect(result.status).toBe(0);
    expect(result.stderr).toContain("check-tsdoc: 0 failure(s)");
  });
});
