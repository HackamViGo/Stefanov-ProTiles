/**
 * @file Pure scan logic: forbid direct temp-dir APIs outside tests/helpers/tempDir.ts.
 */

const MKDTEMP = ["mk", "dtemp", "Sync"].join("");
const MKDTEMP_FN = ["mk", "dtemp"].join("");

const BANNED_SUBSTRINGS = [
  MKDTEMP,
  MKDTEMP_FN + "(",
  "tmpdir(",
  "os.tmpdir",
  '"/tmp/',
  "'/tmp/",
  "process.env.TMPDIR",
  "process.env.TMP",
  "process.env.TEMP",
];

/** Paths (POSIX) exempt from the tracked-file scan (helper + this policy module). */
export const TEMP_DIR_POLICY_ALLOWLIST = new Set([
  "tests/helpers/tempDir.ts",
  "tests/gates/tempDirPolicy.ts",
  "tests/gates/tempDirCreationScan.test.ts",
]);

/** FINDING-F1: production temp dirs until owner migrates (TODO owner decision F1). */
export const TEMP_DIR_POLICY_F1_ALLOWLIST = new Set([
  "scripts/lint-matrix/collect-reports.ts",
]);

/**
 * Known non-test hits outside tests/ (documented gaps; must not grow silently).
 * Format matches {@link scanTrackedFilesForTempDirPolicy} lines.
 */
export const TEMP_DIR_POLICY_DOCUMENTED_NON_TEST_VIOLATIONS: readonly string[] =
  [
    "reports/guardrail-revision-3-2026-11-16.md: contains mkdtempSync",
    "reports/guardrail-revision-3-2026-11-16.md: contains tmpdir(",
    'scripts/audit/final-verify.sh: contains "/tmp/',
    'scripts/gates/resolvePlaywrightBrowsersPath.ts: contains "/tmp/',
  ];

/**
 * Returns violation messages for {@link relPath} content (repo-relative POSIX path).
 *
 * @param relPath - Path from git ls-files.
 * @param content - File body.
 * @returns Non-empty when a banned pattern appears.
 */
export function listTempDirPolicyViolations(
  relPath: string,
): (content: string) => string[] {
  return (content: string): string[] => {
    if (
      TEMP_DIR_POLICY_ALLOWLIST.has(relPath) ||
      TEMP_DIR_POLICY_F1_ALLOWLIST.has(relPath)
    ) {
      return [];
    }
    const hits: string[] = [];
    for (const needle of BANNED_SUBSTRINGS) {
      if (content.includes(needle)) {
        hits.push(`${relPath}: contains ${needle}`);
      }
    }
    return hits;
  };
}

/**
 * Scans tracked file bodies for banned temp-dir patterns.
 *
 * @param files - Map of repo-relative path to UTF-8 content.
 * @returns All violation lines.
 */
export function scanTrackedFilesForTempDirPolicy(
  files: ReadonlyMap<string, string>,
): string[] {
  const out: string[] = [];
  for (const [rel, body] of files) {
    const scan = listTempDirPolicyViolations(rel);
    out.push(...scan(body));
  }
  return out;
}
