/**
 * @file verifies tests/manifest.lock.json against on-disk Vitest files and an ed25519 signature.
 */

// Policy: approved tests are frozen (no edit, no delete) but NEW test files need no approval.
// Verification uses only the PUBLIC key in the repo, so anyone (agents, CI) can verify
// and nobody but the owner (private key in `.USER/`) can sign.

import {
  createHash,
  createPrivateKey,
  createPublicKey,
  sign,
  verify,
} from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function getRepoRoot(): string {
  return process.cwd();
}
const MANIFEST_PATH = join("tests", "manifest.lock.json");
const SIG_PATH = `${MANIFEST_PATH}.sig`;

/** Public verification key (committed, protected path — never writable by agents). */
const PUBLIC_KEY_PATH = join("scripts", "test-registry-public-key.pem");

/** Local owner private key file (gitignored under `.USER/`). */
const DEFAULT_PRIVATE_KEY_FILE = join(".USER", "test-registry-private-key.pem");

/**
 * Reads the committed public key used to verify the manifest signature.
 * @returns PEM text or undefined when the file is missing or empty
 */
export function readTestRegistryPublicKey(): string | undefined {
  const full = join(getRepoRoot(), PUBLIC_KEY_PATH);
  if (!existsSync(full)) {
    return undefined;
  }
  const text = readFileSync(full, "utf8").trim();
  return text.length > 0 ? text : undefined;
}

/**
 * Resolves the owner private key from env or the owner key file (approve only).
 * @returns PEM text or undefined when unavailable
 */
export function resolveTestRegistryPrivateKey(): string | undefined {
  const fromEnv = process.env["TEST_REGISTRY_PRIVATE_KEY"]?.trim();
  if (fromEnv !== undefined && fromEnv.length > 0) {
    return fromEnv;
  }
  const keyFile =
    process.env["TEST_REGISTRY_PRIVATE_KEY_FILE"]?.trim() ??
    DEFAULT_PRIVATE_KEY_FILE;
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
  /** One row per approved Vitest file. */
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
 * Approved tests must still exist and keep their hash. New unregistered
 * test files are allowed (see {@link listUnregisteredTests}).
 *
 * @param manifest - Parsed manifest.
 * @returns Problem messages; empty when every approved test is intact.
 */
export function listManifestDiskProblems(manifest: TestManifest): string[] {
  const onDisk = new Set(discoverTestFiles());
  const problems: string[] = [];

  for (const row of manifest.files) {
    if (!onDisk.has(row.path)) {
      problems.push(`approved test missing: ${row.path}`);
      continue;
    }
    const actual = sha256HexFile(join(getRepoRoot(), row.path));
    if (actual !== row.sha256) {
      problems.push(`hash mismatch ${row.path}`);
    }
  }
  return problems;
}

/**
 * Lists test files on disk that the manifest does not know yet (allowed, informational).
 *
 * @param manifest - Parsed manifest.
 * @returns Repo-relative paths of new, not yet approved test files.
 */
export function listUnregisteredTests(manifest: TestManifest): string[] {
  const inManifest = new Set(manifest.files.map((row) => row.path));
  return discoverTestFiles().filter((path) => !inManifest.has(path));
}

/**
 * Whether the committed manifest bytes match the stored ed25519 signature.
 *
 * @param publicKeyPem - Public key in PEM form.
 * @returns True when `tests/manifest.lock.json.sig` is a valid signature of the manifest bytes.
 */
export function manifestSignatureMatches(publicKeyPem: string): boolean {
  const sig = readSig();
  if (sig === null) {
    return false;
  }
  const manifestBytes = readFileSync(join(getRepoRoot(), MANIFEST_PATH));
  try {
    return verify(
      null,
      manifestBytes,
      createPublicKey(publicKeyPem),
      Buffer.from(sig, "hex"),
    );
  } catch {
    return false;
  }
}

/**
 * Signs manifest bytes with the owner private key.
 *
 * @param manifestBytes - Exact bytes of the manifest file.
 * @param privateKeyPem - Owner private key in PEM form.
 * @returns hex ed25519 signature
 */
export function signManifestBytes(
  manifestBytes: Buffer,
  privateKeyPem: string,
): string {
  return sign(null, manifestBytes, createPrivateKey(privateKeyPem)).toString(
    "hex",
  );
}

/**
 * Whether a private key belongs to a public key.
 *
 * @param privateKeyPem - Owner private key in PEM form.
 * @param publicKeyPem - Repo public key in PEM form.
 * @returns True when the public halves are identical.
 */
export function publicKeyMatchesPrivate(
  privateKeyPem: string,
  publicKeyPem: string,
): boolean {
  try {
    const derived = createPublicKey(createPrivateKey(privateKeyPem)).export({
      type: "spki",
      format: "der",
    });
    const stored = createPublicKey(publicKeyPem).export({
      type: "spki",
      format: "der",
    });
    return derived.equals(stored);
  } catch {
    return false;
  }
}

function main(): void {
  const manifest = readManifest();
  if (!manifest) fail(`missing ${MANIFEST_PATH}`);

  const problems = listManifestDiskProblems(manifest);
  if (problems.length > 0) fail(problems.join("\n"));

  const unregistered = listUnregisteredTests(manifest);

  const sig = readSig();
  if (!sig) {
    process.stderr.write(
      `test-registry: no signature in ${SIG_PATH} — owner must run pnpm run test:registry:approve\n`,
    );
    process.exit(0);
  }

  const publicKey = readTestRegistryPublicKey();
  if (publicKey === undefined) {
    fail(
      `manifest has a signature in ${SIG_PATH} but the public key is missing (${PUBLIC_KEY_PATH})`,
    );
  }

  if (!manifestSignatureMatches(publicKey)) {
    fail(
      "signature does not match manifest bytes (owner must re-approve, or tampering)",
    );
  }

  const note =
    unregistered.length > 0
      ? ` (${String(unregistered.length)} new unregistered test file(s) allowed)`
      : "";
  process.stderr.write(`test-registry: manifest and signature OK${note}\n`);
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
 * @returns manifest bytes as written (for signing)
 */
export function writeManifestFile(manifest: TestManifest): Buffer {
  const body = `${JSON.stringify(manifest, null, 2)}\n`;
  writeFileSync(join(getRepoRoot(), MANIFEST_PATH), body, "utf8");
  return Buffer.from(body, "utf8");
}

/**
 * Persists the signature next to the manifest.
 * @param digest hex ed25519 signature of manifest bytes
 */
export function writeSignature(digest: string): void {
  writeFileSync(join(getRepoRoot(), SIG_PATH), `${digest}\n`, "utf8");
}
