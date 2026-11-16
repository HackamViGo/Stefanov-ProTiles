/**
 * @file Stop hook must exit non-zero on thrown errors (fail closed).
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const TRACKED_STOP = join(ROOT, "scripts", "cursor-hooks", "agent-stop.mjs");

describe("stop hook fail closed", () => {
  it("exits non-zero when stdin is not valid JSON", () => {
    expect(existsSync(TRACKED_STOP), "tracked stop hook missing").toBe(true);
    const result = spawnSync("node", [TRACKED_STOP], {
      cwd: ROOT,
      encoding: "utf8",
      input: "{not-json",
    });
    // Strict guardrails 22 §09: catch must exit non-zero (fail closed).
    expect(result.status, result.stdout + result.stderr).not.toBe(0);
  });
});
