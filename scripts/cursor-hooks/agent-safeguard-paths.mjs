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
];

export function matchSafeguardPath(repoPath) {
  const p = repoPath.replace(/\\/g, "/").replace(/^\.\//, "");
  for (const row of SAFEGUARD_PATH_PATTERNS) {
    if (row.pattern.test(p)) return row.label;
  }
  return null;
}
