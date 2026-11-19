/* Repo paths agents must not edit without owner (fix product code instead). */

export const SAFEGUARD_PATH_PATTERNS = [
  { pattern: /^scripts\/bypass-allowlist\.json$/i, label: "bypass allowlist" },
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
  { pattern: /^\.cursor\/hooks\.json$/i, label: "Cursor hooks manifest" },
  { pattern: /^\.cursor\/hooks\//i, label: "Cursor hook runtime" },
  {
    pattern: /^scripts\/archive\/cursor-hooks\//i,
    label: "archived cursor-hook installer",
  },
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
  ".cursor/hooks/ship-guard-lib.mjs",
];

export function matchSafeguardPath(repoPath) {
  const p = repoPath.replace(/\\/g, "/").replace(/^\.\//, "");
  for (const row of SAFEGUARD_PATH_PATTERNS) {
    if (row.pattern.test(p)) return row.label;
  }
  return null;
}
