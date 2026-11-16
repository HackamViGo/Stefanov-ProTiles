---
kind: runbook
id: 010-agent-safeguard-path-patterns
title: "Owner action: extend safeguard path patterns (GATE-SAFEGUARD-001)"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: `scripts/cursor-hooks/agent-safeguard-paths.mjs`

Agents must not edit `scripts/cursor-hooks/`. Replace the tracked file with the
full contents below. Do not hand-edit gitignored
`.cursor/hooks/agent-safeguard-paths.mjs`.

**Why (GATE-SAFEGUARD-001):** `matchSafeguardPath` returns null for
`package.json`, `scripts/validate-frontmatter.ts`, `docs/schemas/`,
`scripts/css-audit/`, `scripts/content-audit/`, `tsconfig.json`,
`stylelint.config.mjs`, `.prettierrc.json`, and `scripts/gates/`.
`scripts/check-*.ts` is already protected; `scripts/gates/` is not.
`scripts/cursor-hooks/` is owner-only in policy but missing from the pattern
list, so an agent can edit the ship guard itself.

Existing rows stay (allowlist, test registry manifest, Husky, GitHub workflows,
ESLint, dependency-cruiser, jscpd, knip, coverage policy, Vitest,
`scripts/check-*.ts`, `.cursorrules`). New rows are appended.
`REQUIRED_SAFEGUARD_PATHS` is the list `tests/gates/safeguardPaths.test.ts`
imports: the nine backlog paths plus `scripts/cursor-hooks/ship-guard-lib.mjs`.

## Replacement (full file)

<!-- prettier-ignore -->
```javascript
/* Repo paths agents must not edit without owner (fix product code instead). */

export const SAFEGUARD_PATH_PATTERNS = [
  { pattern: /^scripts\/bypass-allowlist\.json$/i, label: "bypass allowlist" },
  {
    pattern: /^tests\/manifest\.lock\.json(\.sig)?$/i,
    label: "test registry manifest",
  },
  { pattern: /^\.husky\//i, label: "Husky hooks" },
  { pattern: /^\.github\/workflows\//i, label: "GitHub Actions" },
  { pattern: /^eslint\.config\.mjs$/i, label: "ESLint config" },
  {
    pattern: /^\.dependency-cruiser\.cjs$/i,
    label: "dependency-cruiser config",
  },
  { pattern: /^\.jscpd\.json$/i, label: "jscpd config" },
  { pattern: /^knip\.jsonc$/i, label: "knip config" },
  { pattern: /^coverage-policy\.json$/i, label: "coverage policy" },
  { pattern: /^vitest\.config\.ts$/i, label: "Vitest config" },
  { pattern: /^scripts\/check-[a-z0-9-]+\.ts$/i, label: "gate scripts" },
  { pattern: /^\.cursorrules$/i, label: ".cursorrules safeguards" },
  { pattern: /^package\.json$/i, label: "package manifest" },
  {
    pattern: /^scripts\/validate-frontmatter\.ts$/i,
    label: "frontmatter validator",
  },
  { pattern: /^docs\/schemas\//i, label: "docs schemas" },
  { pattern: /^scripts\/css-audit\//i, label: "CSS audit scripts" },
  { pattern: /^scripts\/content-audit\//i, label: "content audit scripts" },
  { pattern: /^tsconfig\.json$/i, label: "TypeScript config" },
  { pattern: /^stylelint\.config\.mjs$/i, label: "Stylelint config" },
  { pattern: /^\.prettierrc\.json$/i, label: "Prettier config" },
  { pattern: /^scripts\/gates\//i, label: "gate registry and runners" },
  { pattern: /^scripts\/cursor-hooks\//i, label: "cursor hook sources" },
];

/** Paths tests/gates/safeguardPaths.test.ts requires to be protected. */
export const REQUIRED_SAFEGUARD_PATHS = [
  "package.json",
  "scripts/validate-frontmatter.ts",
  "docs/schemas/tsdoc-tags.yaml",
  "scripts/css-audit/check-unused.mjs",
  "scripts/content-audit/scanContentReferences.ts",
  "tsconfig.json",
  "stylelint.config.mjs",
  ".prettierrc.json",
  "scripts/gates/registry.ts",
  "scripts/cursor-hooks/ship-guard-lib.mjs",
];

export function matchSafeguardPath(repoPath) {
  const p = repoPath.replace(/\\/g, "/").replace(/^\.\//, "");
  for (const row of SAFEGUARD_PATH_PATTERNS) {
    if (row.pattern.test(p)) return row.label;
  }
  return null;
}
```

## Apply

1. Replace `scripts/cursor-hooks/agent-safeguard-paths.mjs` with the block
   above.
2. From the repo root:

```bash
pnpm run hooks:install
```

That copies this file (and `ship-guard-lib.mjs` if you already applied 009) into
`.cursor/hooks/`.

## Verify

```bash
node --input-type=module -e '
import { matchSafeguardPath, REQUIRED_SAFEGUARD_PATHS } from "./scripts/cursor-hooks/agent-safeguard-paths.mjs";
const paths = [
  "package.json",
  "scripts/validate-frontmatter.ts",
  "docs/schemas/tsdoc-tags.yaml",
  "scripts/css-audit/check-unused.mjs",
  "scripts/content-audit/scanContentReferences.ts",
  "tsconfig.json",
  "stylelint.config.mjs",
  ".prettierrc.json",
  "scripts/gates/registry.ts",
  "scripts/cursor-hooks/ship-guard-lib.mjs",
  "eslint.config.mjs",
  "scripts/check-bypass-annotations.ts",
  ".husky/pre-commit",
];
for (const p of paths) {
  if (matchSafeguardPath(p) === null) {
    console.error("unprotected", p);
    process.exit(1);
  }
}
for (const p of paths.slice(0, 10)) {
  if (!REQUIRED_SAFEGUARD_PATHS.includes(p)) {
    console.error("missing enum", p);
    process.exit(1);
  }
}
if (matchSafeguardPath("src/app/home/page.tsx") !== null) {
  console.error("false positive");
  process.exit(1);
}
console.log("safeguard paths ok");
'
pnpm exec vitest run tests/gates/safeguardPaths.test.ts
```

Expect `safeguard paths ok` and a passing Vitest file. Run Vitest once
`tests/gates/safeguardPaths.test.ts` is in the tree.

**Until you apply this:** those paths stay editable by agents. The current rows
stay protected.
