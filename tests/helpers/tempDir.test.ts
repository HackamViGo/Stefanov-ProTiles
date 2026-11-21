/**
 * @file Contract tests for tests/helpers/tempDir.ts.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TEST_TMP_ROOT, assertRemovableTempPath, makeTempDir } from "./tempDir";

describe("tempDir helper", () => {
  it("creates a directory inside TEST_TMP_ROOT", () => {
    const dir = makeTempDir("td-helper-");
    expect(dir.startsWith(`${TEST_TMP_ROOT}/`)).toBe(true);
    expect(existsSync(dir)).toBe(true);
  });

  it("returns different paths on successive calls", () => {
    const a = makeTempDir("td-uniq-a-");
    const b = makeTempDir("td-uniq-b-");
    expect(a).not.toBe(b);
  });

  it("refuses to remove a path outside the temp root", () => {
    expect(() => {
      assertRemovableTempPath(join(TEST_TMP_ROOT, "..", "outside"));
    }).toThrow(/outside test temp root/);
    expect(() => {
      assertRemovableTempPath(TEST_TMP_ROOT);
    }).toThrow(/Refusing to remove the test temp root/);
  });
});
