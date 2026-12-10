/**
 * @file C2-8 — protected gate-file changes must include a docs/adrs/ update.
 */

import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { gitOutput, gitRepoRoot } from "./gitRoot";

const requireFromChecks = createRequire(fileURLToPath(import.meta.url));
const { isProtected } = requireFromChecks(
  "../../.cursor/hooks/lib/rules.mjs",
) as { isProtected: (path: string) => boolean };

type PathChange = { path: string; status: string };

function normalizePath(root: string, path: string): string {
  const rel = relative(root, path).replace(/\\/g, "/");
  return rel.startsWith("/") ? rel.slice(1) : rel;
}

function parseNameStatus(stdout: string): PathChange[] {
  const changes: PathChange[] = [];
  for (const line of stdout.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }
    const tab = trimmed.indexOf("\t");
    if (tab < 0) {
      continue;
    }
    const status = trimmed.slice(0, tab).trim();
    const rawPath = trimmed.slice(tab + 1).trim();
    const path = rawPath.includes("\t")
      ? (rawPath.split("\t").pop()?.trim() ?? rawPath)
      : rawPath;
    changes.push({ status: status.charAt(0), path });
  }
  return changes;
}

function parseNameOnlyAsAdded(stdout: string): PathChange[] {
  return stdout
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((path) => ({ status: "A", path }));
}

function mergeBaseOrExit(): string {
  try {
    const base = gitOutput(["merge-base", "HEAD", "origin/main"]).trim();
    if (!base) {
      process.stderr.write(
        "gate-adr: cannot resolve origin/main (fetch or add remote ref)\n",
      );
      process.exit(1);
    }
    return base;
  } catch {
    process.stderr.write(
      "gate-adr: cannot resolve origin/main (fetch or add remote ref)\n",
    );
    process.exit(1);
  }
}

function changedPaths(root: string): PathChange[] {
  const byPath = new Map<string, string>();
  const base = mergeBaseOrExit();

  for (const { status, path } of parseNameStatus(
    gitOutput(["diff", "--name-status", `${base}...HEAD`]),
  )) {
    byPath.set(path, status);
  }

  if (process.env["CI"] !== "true") {
    for (const { status, path } of parseNameStatus(
      gitOutput(["diff", "--cached", "--name-status"]),
    )) {
      byPath.set(path, status);
    }
    for (const { status, path } of parseNameStatus(
      gitOutput(["diff", "--name-status"]),
    )) {
      byPath.set(path, status);
    }
    for (const { path } of parseNameOnlyAsAdded(
      gitOutput(["ls-files", "--others", "--exclude-standard"]),
    )) {
      byPath.set(path, "A");
    }
  }

  return [...byPath.entries()].map(([path, status]) => ({
    path: normalizePath(root, join(root, path)),
    status,
  }));
}

function addsOrModifiesAdr(changes: PathChange[]): boolean {
  return changes.some(({ path, status }) => {
    if (status === "D") {
      return false;
    }
    return (
      path.startsWith("docs/adrs/") &&
      path.endsWith(".md") &&
      !path.includes("/archive/")
    );
  });
}

function main(): void {
  const root = gitRepoRoot();
  const adrDir = join(root, "docs/adrs");
  if (!existsSync(adrDir)) {
    process.stderr.write("gate-adr: docs/adrs/ is missing\n");
    process.exit(1);
  }
  const changes = changedPaths(root);
  const paths = changes.map((c) => c.path);
  const protectedTouched = paths.filter((p) => isProtected(p));
  if (protectedTouched.length === 0) {
    process.stderr.write("gate-adr: ok\n");
    return;
  }
  if (!addsOrModifiesAdr(changes)) {
    process.stderr.write(
      "gate-adr: protected gate files changed without an ADR update in docs/adrs/:\n" +
        protectedTouched.map((p) => `  ${p}`).join("\n") +
        "\n",
    );
    process.exit(1);
  }
  process.stderr.write("gate-adr: ok\n");
}

main();
