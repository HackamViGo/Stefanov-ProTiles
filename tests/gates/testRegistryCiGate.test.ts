/**
 * @file gate: registry HMAC must be verified whenever .sig exists.
 */

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("test registry CLI HMAC gate", () => {
  it("exits non-zero when HMAC key is missing (even outside CI)", () => {
    const script = join(root, "scripts", "check-test-registry.ts");
    const result = spawnSync("pnpm", ["exec", "tsx", script], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        CI: "",
        TEST_REGISTRY_REQUIRE_HMAC: "",
        TEST_REGISTRY_APPROVE_KEY: "",
        TEST_REGISTRY_APPROVE_KEY_FILE: "/nonexistent/test-registry-key",
      },
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/approve key is missing/);
  });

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
