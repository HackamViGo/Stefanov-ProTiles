/**
 * @file gate: registry signature must be verified whenever .sig exists, with the public key only.
 */

import { spawnSync } from "node:child_process";
import { generateKeyPairSync, type KeyObject } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { signManifestBytes } from "../../scripts/check-test-registry";

const root = process.cwd();
const script = join(root, "scripts", "check-test-registry.ts");
const tsx = join(root, "node_modules", ".bin", "tsx");

const MANIFEST_BODY = `${JSON.stringify(
  {
    schemaVersion: 1,
    files: [],
    approval: { approvedAt: "2026-11-15", reason: "ci gate fixture" },
  },
  null,
  2,
)}\n`;

function pem(key: { publicKey: KeyObject; privateKey: KeyObject }): {
  publicPem: string;
  privatePem: string;
} {
  return {
    publicPem: key.publicKey.export({ type: "spki", format: "pem" }),
    privatePem: key.privateKey.export({ type: "pkcs8", format: "pem" }),
  };
}

function makeSignedRepo(options: {
  publicKeyPem?: string;
  signWith: string;
}): string {
  const repo = mkdtempSync(join(tmpdir(), "registry-ci-"));
  mkdirSync(join(repo, "tests"), { recursive: true });
  mkdirSync(join(repo, "scripts"), { recursive: true });
  writeFileSync(join(repo, "tests", "manifest.lock.json"), MANIFEST_BODY);
  writeFileSync(
    join(repo, "tests", "manifest.lock.json.sig"),
    `${signManifestBytes(Buffer.from(MANIFEST_BODY, "utf8"), options.signWith)}\n`,
  );
  if (options.publicKeyPem !== undefined) {
    writeFileSync(
      join(repo, "scripts", "test-registry-public-key.pem"),
      options.publicKeyPem,
    );
  }
  return repo;
}

function runCheck(cwd: string, env: Record<string, string> = {}) {
  return spawnSync(tsx, [script], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, CI: "", ...env },
  });
}

describe("test registry CLI signature gate", () => {
  it("exits non-zero when the public key is missing", () => {
    const owner = pem(generateKeyPairSync("ed25519"));
    const repo = makeSignedRepo({ signWith: owner.privatePem });
    const result = runCheck(repo);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/public key is missing/);
  });

  it("exits non-zero when the signature was made by a different key", () => {
    const owner = pem(generateKeyPairSync("ed25519"));
    const attacker = pem(generateKeyPairSync("ed25519"));
    const repo = makeSignedRepo({
      publicKeyPem: owner.publicPem,
      signWith: attacker.privatePem,
    });
    const result = runCheck(repo);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/signature does not match/);
  });

  it("passes with only the public key (no private key needed to verify)", () => {
    const owner = pem(generateKeyPairSync("ed25519"));
    const repo = makeSignedRepo({
      publicKeyPem: owner.publicPem,
      signWith: owner.privatePem,
    });
    const result = runCheck(repo, {
      TEST_REGISTRY_PRIVATE_KEY: "",
      TEST_REGISTRY_PRIVATE_KEY_FILE: "/nonexistent/test-registry-private-key",
    });
    expect(result.status, result.stderr).toBe(0);
    expect(result.stderr).toMatch(/manifest and signature OK/);
  });
});
