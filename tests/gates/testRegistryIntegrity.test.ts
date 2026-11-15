/**
 * @file gate: test manifest inventory and ed25519 signature helpers.
 */

import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import {
  listManifestDiskProblems,
  listUnregisteredTests,
  manifestSignatureMatches,
  publicKeyMatchesPrivate,
  signManifestBytes,
  type TestManifest,
} from "../../scripts/check-test-registry";

const SAMPLE_TEST =
  "import { expect, it } from 'vitest';\nit('x', () => { expect(1).toBe(1); });\n";

function makeRepo(prefix: string): string {
  const repoRoot = mkdtempSync(join(tmpdir(), prefix));
  mkdirSync(join(repoRoot, "tests"), { recursive: true });
  return repoRoot;
}

function inRepo<T>(repoRoot: string, run: () => T): T {
  const originalCwd = process.cwd();
  try {
    process.chdir(repoRoot);
    return run();
  } finally {
    process.chdir(originalCwd);
  }
}

describe("test registry integrity", () => {
  it("reports no disk problems for the live manifest inventory", () => {
    const manifest = JSON.parse(
      readFileSync(join(process.cwd(), "tests/manifest.lock.json"), "utf8"),
    ) as TestManifest;
    expect(listManifestDiskProblems(manifest)).toEqual([]);
  });

  it("flags hash mismatch between manifest and disk", () => {
    const repoRoot = makeRepo("registry-disk-");
    writeFileSync(join(repoRoot, "tests", "sample.test.ts"), SAMPLE_TEST);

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

    const problems = inRepo(repoRoot, () => listManifestDiskProblems(manifest));
    expect(problems.some((p) => p.includes("hash mismatch"))).toBe(true);
  });

  it("flags an approved test that was deleted", () => {
    const repoRoot = makeRepo("registry-missing-");

    const manifest: TestManifest = {
      schemaVersion: 1,
      files: [
        {
          path: "tests/gone.test.ts",
          sha256: "0".repeat(64),
          added: "2026-11-12",
        },
      ],
    };

    const problems = inRepo(repoRoot, () => listManifestDiskProblems(manifest));
    expect(problems.some((p) => p.includes("approved test missing"))).toBe(
      true,
    );
  });

  it("allows new unregistered tests without approval", () => {
    const repoRoot = makeRepo("registry-new-");
    writeFileSync(join(repoRoot, "tests", "brand-new.test.ts"), SAMPLE_TEST);

    const manifest: TestManifest = { schemaVersion: 1, files: [] };

    inRepo(repoRoot, () => {
      expect(listManifestDiskProblems(manifest)).toEqual([]);
      expect(listUnregisteredTests(manifest)).toEqual([
        "tests/brand-new.test.ts",
      ]);
    });
  });

  it("manifestSignatureMatches is true only for the signed bytes and the right public key", () => {
    const repoRoot = makeRepo("registry-sig-");

    const manifest: TestManifest = {
      schemaVersion: 1,
      files: [],
      approval: { approvedAt: "2026-11-12", reason: "gate test fixture" },
    };

    const body = `${JSON.stringify(manifest, null, 2)}\n`;
    writeFileSync(join(repoRoot, "tests", "manifest.lock.json"), body, "utf8");

    const owner = generateKeyPairSync("ed25519");
    const other = generateKeyPairSync("ed25519");
    const ownerPublic = owner.publicKey.export({ type: "spki", format: "pem" });
    const ownerPrivate = owner.privateKey.export({
      type: "pkcs8",
      format: "pem",
    });
    const otherPublic = other.publicKey.export({ type: "spki", format: "pem" });

    writeFileSync(
      join(repoRoot, "tests", "manifest.lock.json.sig"),
      `${signManifestBytes(Buffer.from(body, "utf8"), ownerPrivate)}\n`,
      "utf8",
    );

    inRepo(repoRoot, () => {
      expect(manifestSignatureMatches(ownerPublic)).toBe(true);
      expect(manifestSignatureMatches(otherPublic)).toBe(false);
    });

    // tampering with the manifest breaks the signature
    writeFileSync(
      join(repoRoot, "tests", "manifest.lock.json"),
      `${body} `,
      "utf8",
    );
    inRepo(repoRoot, () => {
      expect(manifestSignatureMatches(ownerPublic)).toBe(false);
    });
  });

  it("publicKeyMatchesPrivate pairs only the matching keys", () => {
    const a = generateKeyPairSync("ed25519");
    const b = generateKeyPairSync("ed25519");
    const aPublic = a.publicKey.export({ type: "spki", format: "pem" });
    const aPrivate = a.privateKey.export({ type: "pkcs8", format: "pem" });
    const bPublic = b.publicKey.export({ type: "spki", format: "pem" });

    expect(publicKeyMatchesPrivate(aPrivate, aPublic)).toBe(true);
    expect(publicKeyMatchesPrivate(aPrivate, bPublic)).toBe(false);
  });
});
