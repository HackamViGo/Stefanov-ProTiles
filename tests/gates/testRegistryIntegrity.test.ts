/**
 * @file gate: test manifest inventory and HMAC helpers.
 */

import { createHmac } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
  listManifestDiskProblems,
  manifestSignatureMatches,
  type TestManifest,
} from "../../scripts/check-test-registry";

describe("test registry integrity", () => {
  it("reports no disk problems for the live manifest inventory", () => {
    const manifest = JSON.parse(
      readFileSync(join(process.cwd(), "tests/manifest.lock.json"), "utf8"),
    ) as TestManifest;
    expect(listManifestDiskProblems(manifest)).toEqual([]);
  });

  it("flags hash mismatch between manifest and disk", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "registry-disk-"));
    const originalCwd = process.cwd();
    mkdirSync(join(repoRoot, "tests"), { recursive: true });
    const testPath = join(repoRoot, "tests", "sample.test.ts");
    writeFileSync(
      testPath,
      "import { expect, it } from 'vitest';\nit('x', () => { expect(1).toBe(1); });\n",
    );

    const manifest: TestManifest = {
      schemaVersion: 1,
      files: [
        {
          path: "tests/sample.test.ts",
          sha256: "0".repeat(64),
          added: "2026-11-12",
        },
      ],
    };

    try {
      process.chdir(repoRoot);
      const problems = listManifestDiskProblems(manifest);
      expect(problems.some((p) => p.includes("hash mismatch"))).toBe(true);
    } finally {
      process.chdir(originalCwd);
    }
  });

  it("manifestSignatureMatches is true only for the signed bytes", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "registry-hmac-"));
    const originalCwd = process.cwd();
    mkdirSync(join(repoRoot, "tests"), { recursive: true });

    const manifest: TestManifest = {
      schemaVersion: 1,
      files: [],
      approval: { approvedAt: "2026-11-12", reason: "gate test fixture" },
    };

    const body = `${JSON.stringify(manifest, null, 2)}\n`;
    writeFileSync(join(repoRoot, "tests", "manifest.lock.json"), body, "utf8");
    const key = "test-registry-hmac-key";
    const digest = createHmac("sha256", key).update(body).digest("hex");
    writeFileSync(
      join(repoRoot, "tests", "manifest.lock.json.sig"),
      `${digest}\n`,
      "utf8",
    );

    try {
      process.chdir(repoRoot);
      expect(manifestSignatureMatches(key)).toBe(true);
      expect(manifestSignatureMatches("wrong-key")).toBe(false);
    } finally {
      process.chdir(originalCwd);
    }
  });
});
