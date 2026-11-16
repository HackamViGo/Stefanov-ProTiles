/**
 * @file Negative/positive fixtures for the secrets scanner.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { scanSecrets } from "../../scripts/secrets-scan/scan-secrets";

function gitInit(repoRoot: string): void {
  spawnSync("git", ["init"], { cwd: repoRoot, encoding: "utf8" });
  spawnSync("git", ["add", "-A"], { cwd: repoRoot, encoding: "utf8" });
}

describe("secrets scan", () => {
  it("flags a fake AKIA key in a tracked fixture", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "secrets-akia-"));
    writeFileSync(join(repoRoot, "leak.txt"), "key=AKIAIOSFODNN7EXAMPLE\n");
    gitInit(repoRoot);
    const findings = scanSecrets(repoRoot);
    expect(findings.some((f) => f.kind === "aws-access-key")).toBe(true);
  });

  it("flags a PEM private key header", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "secrets-pem-"));
    writeFileSync(
      join(repoRoot, "id_rsa.txt"),
      "-----BEGIN RSA PRIVATE KEY-----\nMIIE\n",
    );
    gitInit(repoRoot);
    expect(scanSecrets(repoRoot).some((f) => f.kind === "private-key")).toBe(
      true,
    );
  });

  it("allows a secret line only with allowlist note", () => {
    const repoRoot = mkdtempSync(join(tmpdir(), "secrets-allow-"));
    mkdirSync(join(repoRoot, "scripts"), { recursive: true });
    writeFileSync(
      join(repoRoot, "docs.md"),
      "example AKIAIOSFODNN7EXAMPLE in docs\n",
    );
    writeFileSync(
      join(repoRoot, "scripts", "bypass-allowlist.json"),
      JSON.stringify({
        entries: [],
        secretAllowlist: [
          {
            file: "docs.md",
            line: 1,
            kind: "secret-aws",
            note: "documentation example key",
          },
        ],
      }),
    );
    gitInit(repoRoot);
    expect(scanSecrets(repoRoot)).toEqual([]);
  });
});
