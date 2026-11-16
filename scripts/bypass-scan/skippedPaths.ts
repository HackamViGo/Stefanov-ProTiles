/**
 * @file Rules for `skippedPaths` in `scripts/bypass-allowlist.json`.
 */

/** Glob-ish prefixes that must never appear in skippedPaths. */
export const FORBIDDEN_SKIPPED_PATH_PREFIXES = [
  "src/",
  "tests/",
  "scripts/",
  "docs/",
  "content/",
] as const;

/** Allowed skippedPaths entries (exact or prefix patterns). */
export const ALLOWED_SKIPPED_PATH_PATTERNS = [
  /^node_modules(\/|$)/,
  /^\.next(\/|$)/,
  /^coverage(\/|$)/,
  /^\.git(\/|$)/,
  /^pnpm-lock\.yaml$/,
  /^package-lock\.json$/,
  /^yarn\.lock$/,
  /^public\/.*\.(?:avif|png|jpe?g|gif|webp|ico|woff2?|ttf|otf|eot)$/i,
] as const;

/**
 * Reports whether a skippedPaths entry is allowed.
 *
 * @param entry - Path or glob-like string from the allowlist.
 * @returns True when the entry is in the allowed set.
 */
export function isAllowedSkippedPath(entry: string): boolean {
  const normalized = entry.replace(/\\/g, "/").replace(/^\.\//, "");
  if (normalized.endsWith(".md") || normalized.includes("*.md")) {
    return false;
  }
  for (const prefix of FORBIDDEN_SKIPPED_PATH_PREFIXES) {
    if (
      normalized === prefix.slice(0, -1) ||
      normalized.startsWith(prefix) ||
      normalized.includes(`/${prefix}`) ||
      normalized.startsWith(`**/${prefix}`)
    ) {
      return false;
    }
  }
  return ALLOWED_SKIPPED_PATH_PATTERNS.some((re) => re.test(normalized));
}

/**
 * Validates a skippedPaths array; returns problem strings.
 *
 * @param skippedPaths - Candidate list from allowlist JSON.
 * @returns Human-readable problems (empty when valid).
 */
export function listSkippedPathProblems(
  skippedPaths: readonly string[] | undefined,
): string[] {
  if (skippedPaths === undefined) {
    return ["skippedPaths missing (must be present, may be empty array)"];
  }
  if (!Array.isArray(skippedPaths)) {
    return ["skippedPaths must be an array"];
  }
  const problems: string[] = [];
  for (const entry of skippedPaths) {
    if (typeof entry !== "string" || entry.trim() === "") {
      problems.push("skippedPaths entry must be a non-empty string");
      continue;
    }
    if (!isAllowedSkippedPath(entry)) {
      problems.push(`forbidden skippedPaths entry: ${entry}`);
    }
  }
  return problems;
}
