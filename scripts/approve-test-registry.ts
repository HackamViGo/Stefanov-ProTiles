/**
 * @file owner workflow: refresh tests/manifest.lock.json and sign it with the owner private key.
 */

import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { spawnSync } from "node:child_process";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildManifestFromDisk,
  listManifestDiskProblems,
  listUnregisteredTests,
  manifestSignatureMatches,
  publicKeyMatchesPrivate,
  readTestRegistryPublicKey,
  resolveTestRegistryPrivateKey,
  signManifestBytes,
  writeManifestFile,
  writeSignature,
  type TestManifest,
} from "./check-test-registry";

const repoRoot = process.cwd();
const CONFIRM_PHRASE = "APPROVE TEST REGISTRY";
const MANIFEST_PATH = join("tests", "manifest.lock.json");

function resolveApprovalReason(interactive: boolean): string {
  const fromArg = process.argv
    .slice(2)
    .find((entry) => entry.startsWith("--reason="))
    ?.slice("--reason=".length)
    .trim();
  if (fromArg !== undefined && fromArg.length >= 3) {
    return fromArg;
  }
  if (interactive) {
    return "";
  }
  return (process.env["TEST_REGISTRY_APPROVE_REASON"] ?? "").trim();
}

async function promptLine(question: string): Promise<string> {
  const rl = createInterface({ input, output });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

function readOptional(path: string): Buffer | null {
  try {
    return readFileSync(path);
  } catch {
    return null;
  }
}

function restoreOrRemove(path: string, bytes: Buffer | null): void {
  if (bytes === null) {
    try {
      unlinkSync(path);
    } catch {
      // nothing to remove
    }
    return;
  }
  writeFileSync(path, bytes);
}

async function main(): Promise<void> {
  const privateKey = resolveTestRegistryPrivateKey();
  if (privateKey === undefined) {
    console.error(
      "test-registry: owner private key not found — add .USER/test-registry-private-key.pem (or set TEST_REGISTRY_PRIVATE_KEY). Only the repo owner can approve.",
    );
    process.exit(1);
  }

  const publicKey = readTestRegistryPublicKey();
  if (
    publicKey === undefined ||
    !publicKeyMatchesPrivate(privateKey, publicKey)
  ) {
    console.error(
      "test-registry: private key does not match scripts/test-registry-public-key.pem",
    );
    process.exit(1);
  }

  const interactive = process.stdin.isTTY && process.stdout.isTTY;
  if (interactive) {
    const typed = await promptLine(`Type ${CONFIRM_PHRASE}: `);
    if (typed !== CONFIRM_PHRASE) {
      console.error("test-registry: confirmation phrase did not match");
      process.exit(1);
    }
  }

  let reason = resolveApprovalReason(interactive);
  if (interactive && reason.length < 3) {
    reason = await promptLine("Short reason for this registry update: ");
  }

  let previous: TestManifest | null;
  try {
    previous = JSON.parse(
      readFileSync(join(repoRoot, MANIFEST_PATH), "utf8"),
    ) as TestManifest;
  } catch {
    previous = null;
  }

  if (reason.length < 3) {
    if (
      previous !== null &&
      listManifestDiskProblems(previous).length === 0 &&
      listUnregisteredTests(previous).length === 0 &&
      manifestSignatureMatches(publicKey)
    ) {
      process.stderr.write(
        "test-registry: manifest and signature already current (pass --reason= to re-sign)\n",
      );
      return;
    }
    console.error(
      "test-registry: approval reason is required (or set TEST_REGISTRY_APPROVE_REASON)",
    );
    process.exit(1);
  }

  const manifestFile = join(repoRoot, MANIFEST_PATH);
  const sigFile = `${manifestFile}.sig`;
  const oldManifestBytes = readOptional(manifestFile);
  const oldSigBytes = readOptional(sigFile);

  const manifest = buildManifestFromDisk(previous, {
    approvedAt: new Date().toISOString(),
    reason,
  });
  writeManifestFile(manifest);
  const manifestBytes = readFileSync(manifestFile);
  writeSignature(signManifestBytes(manifestBytes, privateKey));

  process.stderr.write(
    "test-registry: running `pnpm run check` — the approval is kept only if it passes\n",
  );
  const gate = spawnSync("pnpm", ["run", "check"], {
    cwd: repoRoot,
    stdio: "inherit",
  });
  if (gate.status !== 0) {
    restoreOrRemove(manifestFile, oldManifestBytes);
    restoreOrRemove(sigFile, oldSigBytes);
    console.error(
      "test-registry: `pnpm run check` FAILED — approval rolled back (manifest and signature restored)",
    );
    process.exit(1);
  }

  process.stderr.write(
    `test-registry: check passed; wrote ${String(manifest.files.length)} entries and tests/manifest.lock.json.sig\n`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
