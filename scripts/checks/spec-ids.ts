/**
 * @file C11-1 — every `// spec:` ID exists; built specs require tests for unmapped rules.
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gitRepoRoot } from "./gitRoot";

/** Specs that require “unmapped rule has a test” (empty until a page build finishes). */
const BUILT_SPECS: string[] = ["price-list-spec.md"];

const SPEC_FILES: Record<string, string> = {
  "SPEC.md": "SPEC.md",
  "price-list-spec.md": "docs/reference/price-list-spec.md",
  "contacts-spec.md": "docs/reference/contacts-spec.md",
};

const RULE_ID = /`([CPK][\d.]+-\d+)`/g;
const VALID_SPEC_ID = /^[CPK][\d.]+-\d+$/;
// `(.*)` so a bare `// spec:` at end of line is caught as empty.
const SPEC_LINE = /\/\/\s*spec:(.*)$/;

type SpecCatalog = {
  specKey: string;
  relPath: string;
  allIds: Set<string>;
  enforcementIds: Set<string>;
};

function readText(root: string, rel: string): string {
  return readFileSync(join(root, rel), "utf8");
}

function collectRuleIds(text: string): Set<string> {
  const ids = new Set<string>();
  for (const match of text.matchAll(RULE_ID)) {
    const id = match[1];
    if (id !== undefined) {
      ids.add(id);
    }
  }
  return ids;
}

function collectEnforcementIds(text: string): Set<string> {
  const start = text.search(/^##\s+\d+\.\s+Enforcement map/m);
  if (start < 0) {
    return new Set();
  }
  const section = text.slice(start);
  const ids = new Set<string>();
  for (const match of section.matchAll(RULE_ID)) {
    const id = match[1];
    if (id !== undefined) {
      ids.add(id);
    }
  }
  return ids;
}

function loadCatalog(root: string): SpecCatalog[] {
  return Object.entries(SPEC_FILES).map(([specKey, relPath]) => {
    const text = readText(root, relPath);
    return {
      specKey,
      relPath,
      allIds: collectRuleIds(text),
      enforcementIds: collectEnforcementIds(text),
    };
  });
}

function unionKnownIds(catalog: SpecCatalog[]): Set<string> {
  const known = new Set<string>();
  for (const spec of catalog) {
    for (const id of spec.allIds) {
      known.add(id);
    }
  }
  return known;
}

function isTypeScriptSource(name: string): boolean {
  return name.endsWith(".ts") || name.endsWith(".tsx");
}

function walkTestSources(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) {
      walkTestSources(abs, acc);
    } else if (isTypeScriptSource(name)) {
      acc.push(abs);
    }
  }
  return acc;
}

function parseSpecPayload(payload: string): {
  ids: string[];
  malformed: string[];
} {
  const tokens = payload.split(/[\s,]+/).filter(Boolean);
  const ids: string[] = [];
  const malformed: string[] = [];
  for (const token of tokens) {
    if (VALID_SPEC_ID.test(token)) {
      ids.push(token);
    } else {
      malformed.push(token);
    }
  }
  return { ids, malformed };
}

function collectSpecComments(root: string): {
  byId: Map<string, string[]>;
  malformed: string[];
} {
  const byId = new Map<string, string[]>();
  const malformed: string[] = [];
  const testsRoot = join(root, "tests");
  const files = walkTestSources(testsRoot);
  for (const abs of files) {
    const rel = abs.slice(root.length + 1);
    const text = readFileSync(abs, "utf8");
    for (const line of text.split("\n")) {
      const match = line.match(SPEC_LINE);
      if (match === null) {
        continue;
      }
      const payload = match[1];
      if (payload === undefined) {
        continue;
      }
      const trimmed = payload.trim();
      if (trimmed === "") {
        malformed.push(`Empty // spec: comment in ${rel}`);
        continue;
      }
      const parsed = parseSpecPayload(trimmed);
      for (const bad of parsed.malformed) {
        malformed.push(`Malformed // spec: token "${bad}" in ${rel}`);
      }
      for (const id of parsed.ids) {
        const list = byId.get(id) ?? [];
        list.push(rel);
        byId.set(id, list);
      }
    }
  }
  return { byId, malformed };
}

function main(): void {
  const root = gitRepoRoot();
  const catalog = loadCatalog(root);
  const known = unionKnownIds(catalog);
  const { byId: comments, malformed } = collectSpecComments(root);
  const errors: string[] = [...malformed];

  for (const [id, files] of comments) {
    if (!known.has(id)) {
      errors.push(
        `Unknown // spec: ${id} in ${files.join(", ")} (not in SPEC or page specs)`,
      );
    }
  }

  for (const spec of catalog) {
    if (!BUILT_SPECS.includes(spec.specKey)) {
      continue;
    }
    for (const id of spec.allIds) {
      if (spec.enforcementIds.has(id)) {
        continue;
      }
      if (!comments.has(id)) {
        errors.push(
          `Rule ${id} in ${spec.relPath} is not in the enforcement map and has no test with // spec: ${id}`,
        );
      }
    }
  }

  if (errors.length > 0) {
    process.stderr.write(`${errors.join("\n")}\n`);
    process.exit(1);
  }
  process.stderr.write("spec-ids: ok\n");
}

main();
