/**
 * @file owner workflow: refresh tests/manifest.lock.json and HMAC signature.
 */

import { createHmac } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildManifestFromDisk,
  resolveTestRegistryApproveKey,
  writeManifestFile,
  writeSignature,
  type TestManifest,
} from "./check-test-registry";

const repoRoot = process.cwd();
const CONFIRM_PHRASE = "APPROVE TEST REGISTRY";
const MANIFEST_PATH = join("tests", "manifest.lock.json");

async function promptLine(question: string): Promise<string> {
  const rl = createInterface({ input, output });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

async function main(): Promise<void> {
  const key = resolveTestRegistryApproveKey();
  if (key === undefined) {
    console.error(
      "test-registry: set TEST_REGISTRY_APPROVE_KEY or add .USER/test-registry-approve-key.txt",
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

  const reason = interactive
    ? await promptLine("Short reason for this registry update: ")
    : (process.env["TEST_REGISTRY_APPROVE_REASON"] ?? "").trim();

  if (reason.length < 3) {
    console.error("test-registry: approval reason is required");
    process.exit(1);
  }

  let previous: TestManifest | null;
  try {
    previous = JSON.parse(
      readFileSync(join(repoRoot, MANIFEST_PATH), "utf8"),
    ) as TestManifest;
  } catch {
    previous = null;
  }

  const manifest = buildManifestFromDisk(previous, {
    approvedAt: new Date().toISOString(),
    reason,
  });
  writeManifestFile(manifest);
  const manifestBytes = readFileSync(join(repoRoot, MANIFEST_PATH));
  const digest = createHmac("sha256", key).update(manifestBytes).digest("hex");
  writeSignature(digest);

  process.stderr.write(
    `test-registry: wrote ${String(manifest.files.length)} entries and tests/manifest.lock.json.sig\n`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
