/**
 * @file Pure coverage matrix: every tracked file must appear in each required tool report.
 */

/** Extensions that participate in the gate coverage matrix. */
export type MatrixExtension =
  | ".ts"
  | ".tsx"
  | ".js"
  | ".mjs"
  | ".cjs"
  | ".css"
  | ".json"
  | ".jsonc"
  | ".md"
  | ".yml";

/** Agent skill blueprints — not product code; lighter matrix (see ADR / lint-matrix README). */
export const SKILL_BLUEPRINT_PREFIX =
  ".cursor/skills/frontend/assets/blueprint/";

const SKILL_BLUEPRINT_TOOLS: Readonly<
  Record<".ts" | ".tsx" | ".css" | ".json", readonly MatrixToolId[]>
> = {
  ".ts": ["eslint", "prettier", "editorconfig", "secrets", "bypass"],
  ".tsx": ["eslint", "prettier", "editorconfig", "secrets", "bypass"],
  ".css": ["prettier", "editorconfig", "secrets", "bypass"],
  ".json": ["json-parse", "prettier", "editorconfig", "secrets"],
};

/** Tool ids that can prove a file was actually processed. */
export type MatrixToolId =
  | "eslint"
  | "prettier"
  | "tsc"
  | "knip"
  | "jscpd"
  | "cruise"
  | "stylelint"
  | "markdownlint"
  | "frontmatter"
  | "json-parse"
  | "jsonc-parse"
  | "editorconfig"
  | "secrets"
  | "bypass"
  | "actionlint";

/** One tool's report of paths it actually processed. */
export type ToolReport = {
  /** Matrix tool id that produced the report. */
  tool: MatrixToolId;
  /** Repo-relative paths from the tool's real report (not a post-hoc glob). */
  files: readonly string[];
};

/** Required tools per extension (EditorConfig/secrets alone never suffice). */
export const REQUIRED_TOOLS_BY_EXTENSION: Record<
  MatrixExtension,
  readonly MatrixToolId[]
> = {
  ".ts": [
    "eslint",
    "prettier",
    "tsc",
    "knip",
    "jscpd",
    "cruise",
    "editorconfig",
    "secrets",
    "bypass",
  ],
  ".tsx": [
    "eslint",
    "prettier",
    "tsc",
    "knip",
    "jscpd",
    "cruise",
    "editorconfig",
    "secrets",
    "bypass",
  ],
  // jscpd owner pattern is `**/*.{ts,tsx,js,mjs,css}` — `.cjs` is not in it.
  ".js": ["eslint", "prettier", "jscpd", "editorconfig", "secrets", "bypass"],
  ".mjs": ["eslint", "prettier", "jscpd", "editorconfig", "secrets", "bypass"],
  ".cjs": ["eslint", "prettier", "editorconfig", "secrets", "bypass"],
  ".css": [
    "stylelint",
    "prettier",
    "jscpd",
    "editorconfig",
    "secrets",
    "bypass",
  ],
  ".json": ["json-parse", "prettier", "editorconfig", "secrets"],
  ".jsonc": ["jsonc-parse", "prettier", "editorconfig", "secrets"],
  ".md": ["markdownlint", "prettier", "frontmatter", "editorconfig", "secrets"],
  ".yml": ["prettier", "actionlint", "editorconfig", "secrets"],
};

/**
 * Maps a repo-relative path to its matrix extension, if any.
 *
 * @param path - Repo-relative path.
 * @returns Matrix extension or null when the path is outside the matrix.
 */
export function extensionForPath(path: string): MatrixExtension | null {
  const normalized = path.replace(/\\/g, "/");
  const base = normalized.split("/").pop() ?? normalized;
  if (/^tsconfig.*\.json$/i.test(base) || base === "tsconfig.json") {
    return ".jsonc";
  }
  if (normalized.endsWith(".jsonc")) return ".jsonc";
  if (normalized.endsWith(".tsx")) return ".tsx";
  if (normalized.endsWith(".ts")) return ".ts";
  if (normalized.endsWith(".mjs")) return ".mjs";
  if (normalized.endsWith(".cjs")) return ".cjs";
  if (normalized.endsWith(".js")) return ".js";
  if (normalized.endsWith(".css")) return ".css";
  if (normalized.endsWith(".json")) return ".json";
  if (normalized.endsWith(".md")) return ".md";
  if (normalized.endsWith(".yml") || normalized.endsWith(".yaml")) {
    if (normalized.startsWith(".github/workflows/")) return ".yml";
    return null;
  }
  return null;
}

/** One missing tool×file pair in the coverage matrix. */
export type CoverageHole = {
  /** Repo-relative path that lacked a required tool. */
  file: string;
  /** Matrix extension for the file. */
  extension: MatrixExtension;
  /** Tool that did not list the file. */
  missingTool: MatrixToolId;
};

/**
 * Returns the required matrix tools for one tracked path.
 * Under `src`/`tests`/`scripts`, `.js`/`.mjs`/`.cjs` also need cruise + knip.
 *
 * @param path - Repo-relative path.
 * @returns Required tools, or null when outside the matrix.
 */
export function requiredToolsForPath(
  path: string,
): readonly MatrixToolId[] | null {
  const extension = extensionForPath(path);
  if (extension === null) return null;
  const normalized = path.replace(/\\/g, "/");
  if (normalized.startsWith(SKILL_BLUEPRINT_PREFIX)) {
    if (extension === ".ts" || extension === ".tsx" || extension === ".css") {
      return SKILL_BLUEPRINT_TOOLS[extension];
    }
    if (extension === ".json") {
      return SKILL_BLUEPRINT_TOOLS[".json"];
    }
    return null;
  }
  const base = REQUIRED_TOOLS_BY_EXTENSION[extension];
  const underCodeRoots = /^(src|tests|scripts)\//.test(normalized);
  if (
    (extension === ".js" || extension === ".mjs" || extension === ".cjs") &&
    underCodeRoots
  ) {
    // Under code roots, JS variants also need dependency-cruiser.
    // Knip project currently covers `*.{ts,tsx}` — do not require knip graph
    // for plain .mjs/.cjs hooks (would force unused-file entry widenings).
    return [...base, "cruise"];
  }
  return base;
}

/**
 * Compares tracked matrix files against real tool reports.
 * A file seen only by EditorConfig or secrets is a hole.
 *
 * @param trackedFiles - Repo-relative paths from `git ls-files`.
 * @param reports - Reports from tools that actually ran.
 * @returns Coverage holes (empty means full coverage).
 */
export function findCoverageHoles(
  trackedFiles: readonly string[],
  reports: readonly ToolReport[],
): CoverageHole[] {
  const byTool = new Map<MatrixToolId, Set<string>>();
  for (const report of reports) {
    const set = byTool.get(report.tool) ?? new Set<string>();
    for (const file of report.files) {
      set.add(file.replace(/\\/g, "/"));
    }
    byTool.set(report.tool, set);
  }

  const holes: CoverageHole[] = [];
  for (const raw of trackedFiles) {
    const file = raw.replace(/\\/g, "/");
    const extension = extensionForPath(file);
    if (extension === null) continue;
    const required = requiredToolsForPath(file);
    if (required === null) continue;
    for (const tool of required) {
      const seen = byTool.get(tool);
      if (!seen || !seen.has(file)) {
        holes.push({ file, extension, missingTool: tool });
      }
    }
  }
  return holes;
}

/**
 * Returns false when any required tool is missing a file from its report.
 *
 * @param trackedFiles - Repo-relative paths from `git ls-files`.
 * @param reports - Reports from tools that actually ran.
 * @returns True only when every matrix requirement is proven.
 */
export function assertCoverageComplete(
  trackedFiles: readonly string[],
  reports: readonly ToolReport[],
): boolean {
  return findCoverageHoles(trackedFiles, reports).length === 0;
}
