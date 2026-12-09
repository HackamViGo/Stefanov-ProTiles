/**
 * @file contacts template must not transitively import calculator math (K1-2).
 */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = process.cwd();
const SRC_ROOT = join(REPO_ROOT, "src");

const FORBIDDEN_PREFIXES = [
  join(SRC_ROOT, "contracts/calculator"),
  join(SRC_ROOT, "ui/hooks/calculator"),
];

const ENTRY_FILES = [
  join(SRC_ROOT, "ui/components/templates/contacts/ContactsPageTemplate.tsx"),
  join(SRC_ROOT, "app/contacts/page.tsx"),
];

const IMPORT_RE =
  /(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,]+\s+from\s+)?["']([^"']+)["']/g;

function resolveImport(importerPath: string, specifier: string): string | null {
  if (!specifier.startsWith("@/") && !specifier.startsWith(".")) {
    return null;
  }
  const base = specifier.startsWith("@/")
    ? join(SRC_ROOT, specifier.slice(2))
    : resolve(dirname(importerPath), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ];
  for (const candidate of candidates) {
    try {
      readFileSync(candidate);
      return resolve(candidate);
    } catch {
      // try next candidate
    }
  }
  return null;
}

function collectForbiddenReachable(entry: string): string[] {
  const queue = [resolve(entry)];
  const seen = new Set<string>();
  const hits: string[] = [];

  while (queue.length > 0) {
    const file = queue.pop();
    if (file === undefined || seen.has(file)) {
      continue;
    }
    seen.add(file);
    if (FORBIDDEN_PREFIXES.some((prefix) => file.startsWith(prefix))) {
      hits.push(file);
      continue;
    }
    let source: string;
    try {
      source = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const match of source.matchAll(IMPORT_RE)) {
      const resolved = resolveImport(file, match[1] ?? "");
      if (resolved !== null && !seen.has(resolved)) {
        queue.push(resolved);
      }
    }
  }
  return hits;
}

describe("contacts hand-off import boundary", () => {
  // spec: K1-2
  it("contacts entry files do not reach calculator contracts or hooks", () => {
    const violations = ENTRY_FILES.flatMap((entry) =>
      collectForbiddenReachable(entry),
    );
    expect(violations).toEqual([]);
  });
});
