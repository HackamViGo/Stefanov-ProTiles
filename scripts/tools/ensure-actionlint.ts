/**
 * @file Downloads a pinned actionlint linux_amd64 release into `.tmp/tools/actionlint`.
 */

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { invokeIfCli, runCheckMain } from "../cli/runCheckCli";

/** Pinned actionlint release tag (not "latest"). */
export const ACTIONLINT_VERSION = "1.7.12";

/** Official linux_amd64 tarball sha256 for {@link ACTIONLINT_VERSION}. */
export const ACTIONLINT_SHA256 =
  "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8";

const ARCHIVE_NAME = `actionlint_${ACTIONLINT_VERSION}_linux_amd64.tar.gz`;
const DOWNLOAD_URL = `https://github.com/rhysd/actionlint/releases/download/v${ACTIONLINT_VERSION}/${ARCHIVE_NAME}`;

/**
 * Resolves the on-disk path for the pinned actionlint binary under repo `.tmp`.
 *
 * @param repoRoot - Repository root.
 * @returns Absolute path to the `actionlint` executable.
 */
export function actionlintBinaryPath(repoRoot: string): string {
  return join(repoRoot, ".tmp", "tools", "actionlint", "actionlint");
}

function fail(message: string): never {
  throw new Error(`ensure-actionlint: ${message}`);
}

function sha256File(path: string): string {
  const hash = createHash("sha256");
  hash.update(readFileSync(path));
  return hash.digest("hex");
}

/**
 * Ensures the pinned actionlint binary exists with the expected checksum.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @returns Absolute path to the verified binary.
 */
export function ensureActionlint(repoRoot: string = process.cwd()): string {
  // DEFAULTED: linux amd64 only — other platforms fail closed with a clear code.
  if (process.platform !== "linux" || process.arch !== "x64") {
    fail(
      `unsupported platform ${process.platform}/${process.arch}; only linux/x64 (amd64) is supported`,
    );
  }

  const bin = actionlintBinaryPath(repoRoot);
  const toolDir = join(repoRoot, ".tmp", "tools", "actionlint");
  const archivePath = join(toolDir, ARCHIVE_NAME);

  if (existsSync(bin)) {
    return bin;
  }

  mkdirSync(toolDir, { recursive: true });

  const curl = spawnSync("curl", ["-fsSL", "-o", archivePath, DOWNLOAD_URL], {
    encoding: "utf8",
  });
  if (curl.status !== 0) {
    fail(
      `download failed (network or missing curl): ${curl.stderr || curl.stdout || "unknown"}`,
    );
  }
  if (!existsSync(archivePath)) {
    fail(`download missing file at ${archivePath}`);
  }

  const digest = sha256File(archivePath);
  if (digest !== ACTIONLINT_SHA256) {
    rmSync(archivePath, { force: true });
    fail(
      `checksum mismatch for ${ARCHIVE_NAME}: expected ${ACTIONLINT_SHA256}, got ${digest}`,
    );
  }

  const extract = spawnSync(
    "tar",
    ["-xzf", archivePath, "-C", toolDir, "actionlint"],
    { encoding: "utf8" },
  );
  if (extract.status !== 0) {
    fail(`extract failed: ${extract.stderr || extract.stdout || "unknown"}`);
  }

  const extracted = join(toolDir, "actionlint");
  if (!existsSync(extracted)) {
    fail("extracted binary missing");
  }
  chmodSync(extracted, 0o755);
  if (extracted !== bin) {
    renameSync(extracted, bin);
  }
  writeFileSync(join(toolDir, "VERSION"), `${ACTIONLINT_VERSION}\n`);
  return bin;
}

function main(): void {
  runCheckMain("", () => {
    process.stdout.write(`${ensureActionlint()}\n`);
  });
}

invokeIfCli(import.meta.url, main);
