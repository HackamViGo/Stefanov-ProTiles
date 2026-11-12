/**
 * @file gate: CI must verify test registry HMAC when .sig exists.
 */

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("test registry CLI CI gate", () => {
  it("exits non-zero in CI when HMAC key is missing", () => {
    const script = join(root, "scripts", "check-test-registry.ts");
    const result = spawnSync("pnpm", ["exec", "tsx", script], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        CI: "true",
        TEST_REGISTRY_APPROVE_KEY: "",
        TEST_REGISTRY_APPROVE_KEY_FILE: "/nonexistent/test-registry-key",
      },
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/approve key is missing/);
  });
});
