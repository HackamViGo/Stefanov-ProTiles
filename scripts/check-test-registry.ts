/**
 * @file verifies tests/manifest.lock.json against on-disk Vitest files and HMAC sig.
 */

import { createHash, createHmac } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function getRepoRoot(): string {
  return process.cwd();
}
const MANIFEST_PATH = join("tests", "manifest.lock.json");
const SIG_PATH = `${MANIFEST_PATH}.sig`;

/** Local owner key file (gitignored under `.USER/`). */
const DEFAULT_APPROVE_KEY_FILE = join(".USER", "test-registry-approve-key.txt");

/**
 * Resolves the HMAC key from env or owner key file.
 * @returns key material or undefined when unavailable
 */
export function resolveTestRegistryApproveKey(): string | undefined {
  const fromEnv = process.env["TEST_REGISTRY_APPROVE_KEY"]?.trim();
  if (fromEnv !== undefined && fromEnv.length > 0) {
    return fromEnv;
  }
  const keyFile =
    process.env["TEST_REGISTRY_APPROVE_KEY_FILE"]?.trim() ??
    DEFAULT_APPROVE_KEY_FILE;
  if (!existsSync(keyFile)) {
    return undefined;
  }
  const fromFile = readFileSync(keyFile, "utf8").trim();
  return fromFile.length > 0 ? fromFile : undefined;
}

type ManifestEntry = {
  path: string;
  sha256: string;
  added: string;
};

/** Committed test inventory consumed by test:registry:check. */
export type TestManifest = {
  /** Manifest format version. */
  schemaVersion: 1;
  /** One row per Vitest file. */
  files: ManifestEntry[];
  /** Present after owner approve. */
  approval?: {
    approvedAt: string;
    reason: string;
  };
};

function sha256HexFile(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function walkTestFiles(dir: string, acc: string[]): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkTestFiles(full, acc);
    else if (entry.name.endsWith(".test.ts")) acc.push(full);
  }
}

function discoverTestFiles(): string[] {
  const found: string[] = [];
  walkTestFiles(join(getRepoRoot(), "tests"), found);
  return found
    .map((full) => relative(getRepoRoot(), full).replace(/\\/g, "/"))
    .sort((a, b) => a.localeCompare(b));
}

function readManifest(): TestManifest | null {
  const full = join(getRepoRoot(), MANIFEST_PATH);
  if (!existsSync(full)) return null;
  return JSON.parse(readFileSync(full, "utf8")) as TestManifest;
}

function readSig(): string | null {
  const full = join(getRepoRoot(), SIG_PATH);
  if (!existsSync(full)) return null;
  const trimmed = readFileSync(full, "utf8").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function fail(message: string): never {
  console.error(`test-registry: ${message}`);
  process.exit(1);
}

/**
 * Compares the committed manifest to on-disk `*.test.ts` files.
 *
 * @param manifest - Parsed manifest.
 * @returns Problem messages; empty when inventory matches disk.
 */
export function listManifestDiskProblems(manifest: TestManifest): string[] {
  const onDisk = new Set(discoverTestFiles());
  const inManifest = new Map(manifest.files.map((row) => [row.path, row]));
  const problems: string[] = [];

  for (const row of manifest.files) {
    if (!onDisk.has(row.path)) {
      problems.push(`manifest lists missing file: ${row.path}`);
      continue;
    }
    const actual = sha256HexFile(join(getRepoRoot(), row.path));
    if (actual !== row.sha256) {
      problems.push(`hash mismatch ${row.path}`);
    }
  }
  for (const path of onDisk) {
    if (!inManifest.has(path)) {
      problems.push(`unregistered test file: ${path}`);
    }
  }
  return problems;
}

/**
 * Whether the committed manifest bytes match the stored HMAC signature.
 *
 * @param key - Owner approve key material.
 * @returns True when `tests/manifest.lock.json.sig` matches the manifest bytes.
 */
export function manifestSignatureMatches(key: string): boolean {
  const sig = readSig();
  if (sig === null) {
    return false;
  }
  const manifestBytes = readFileSync(join(getRepoRoot(), MANIFEST_PATH));
  const expected = createHmac("sha256", key)
    .update(manifestBytes)
    .digest("hex");
  return expected === sig;
}

function main(): void {
  const manifest = readManifest();
  if (!manifest) fail(`missing ${MANIFEST_PATH}`);

  const problems = listManifestDiskProblems(manifest);
  if (problems.length > 0) fail(problems.join("\n"));

  const sig = readSig();
  if (!sig) {
    process.stderr.write(
      `test-registry: no HMAC in ${SIG_PATH} — owner must run pnpm run test:registry:approve\n`,
    );
    process.exit(0);
  }

  const key = resolveTestRegistryApproveKey();
  if (key === undefined) {
    const requireHmac =
      process.env["CI"] === "true" ||
      process.env["CI"] === "1" ||
      process.env["TEST_REGISTRY_REQUIRE_HMAC"] === "1";
    if (requireHmac) {
      fail(
        `manifest has HMAC in ${SIG_PATH} but approve key is missing (set TEST_REGISTRY_APPROVE_KEY or ${DEFAULT_APPROVE_KEY_FILE})`,
      );
    }
    process.stderr.write(
      `test-registry: manifest file hashes OK; HMAC not verified (set TEST_REGISTRY_APPROVE_KEY or ${DEFAULT_APPROVE_KEY_FILE})\n`,
    );
    process.exit(0);
    return;
  }

  if (!manifestSignatureMatches(key)) {
    fail("HMAC does not match manifest bytes (re-approve or fix tampering)");
  }

  process.stderr.write("test-registry: manifest and signature OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}

/**
 * Builds a manifest object from the current tests tree for owner approve.
 * @param previous prior manifest row dates, if any
 * @param approval owner metadata stored in the JSON file
 * @returns manifest ready to write and sign
 */
export function buildManifestFromDisk(
  previous: TestManifest | null,
  approval: { approvedAt: string; reason: string },
): TestManifest {
  const paths = discoverTestFiles();
  const addedByPath = new Map(
    previous?.files.map((row) => [row.path, row.added]) ?? [],
  );
  const today = new Date().toISOString().slice(0, 10);
  const files: ManifestEntry[] = paths.map((path) => ({
    path,
    sha256: sha256HexFile(join(getRepoRoot(), path)),
    added: addedByPath.get(path) ?? today,
  }));
  return {
    schemaVersion: 1,
    files,
    approval,
  };
}

/**
 * Writes manifest JSON to disk.
 * @param manifest inventory to persist
 * @returns manifest bytes as written (for HMAC)
 */
export function writeManifestFile(manifest: TestManifest): Buffer {
  const body = `${JSON.stringify(manifest, null, 2)}\n`;
  writeFileSync(join(getRepoRoot(), MANIFEST_PATH), body, "utf8");
  return Buffer.from(body, "utf8");
}

/**
 * Persists the HMAC digest next to the manifest.
 * @param digest hex HMAC-SHA256 of manifest bytes
 */
export function writeSignature(digest: string): void {
  writeFileSync(join(getRepoRoot(), SIG_PATH), `${digest}\n`, "utf8");
}
