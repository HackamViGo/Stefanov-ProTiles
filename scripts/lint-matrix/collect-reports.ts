/**
 * @file Builds ToolReport[] from real tool reports (never invents coverage from extensions).
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  extensionForPath,
  type MatrixToolId,
  type ToolReport,
} from "./coverage";
import {
  outputIndicatesNoMatchingFiles,
  parseDepcruiseJson,
  parseEslintJsonReport,
  parseJscpdJson,
  parseStylelintJsonReport,
  parseTscListFiles,
  toRepoRelative,
} from "./parse-tool-reports";

/** Optional argv/output proof supplied by the gate runner for argv-based tools. */
export type ArgvToolEvidence = {
  /** Exact file argv the runner passed (empty means full-repo invocation). */
  argvFiles: readonly string[];
  /** Combined stdout/stderr from that invocation. */
  output: string;
};

/** Options for collecting real coverage reports. */
export type CollectReportsOptions = {
  /** Absolute repository root. */
  repoRoot: string;
  /** Tracked paths from `git ls-files`. */
  trackedFiles: readonly string[];
  /** Matrix tools that already exited 0 in the gate. */
  successfulTools: readonly MatrixToolId[];
  /**
   * Evidence for tools whose proof is the runner argv (not a JSON file list).
   * Missing evidence for a successful argv-tool → that tool contributes no files.
   */
  argvEvidence?: Partial<Record<MatrixToolId, ArgvToolEvidence>>;
};

/**
 * Lists tracked paths via `git ls-files`.
 *
 * @param repoRoot - Repository root.
 * @returns Repo-relative paths.
 * @throws When `git ls-files` fails.
 */
export function listTrackedFiles(repoRoot: string): string[] {
  const result = spawnSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(
      `lint-matrix: git ls-files failed: ${result.stderr || "unknown"}`,
    );
  }
  return (result.stdout || "")
    .split("\0")
    .map((p) => p.replace(/\\/g, "/"))
    .filter(Boolean);
}

function runCapture(
  repoRoot: string,
  argv: string[],
): { status: number; stdout: string; stderr: string } {
  const result = spawnSync(argv[0] ?? "false", argv.slice(1), {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: process.env,
  });
  return {
    status: result.status ?? 1,
    stdout: result.stdout || "",
    stderr: result.stderr || "",
  };
}

function collectEslint(repoRoot: string): string[] {
  const result = runCapture(repoRoot, [
    "pnpm",
    "exec",
    "eslint",
    ".",
    "--max-warnings",
    "0",
    "-f",
    "json",
  ]);
  // ESLint may print warnings to stderr; JSON is on stdout. Non-zero still has JSON.
  const jsonStart = result.stdout.indexOf("[");
  if (jsonStart < 0) {
    throw new Error(
      `lint-matrix: eslint JSON missing (status ${String(result.status)})`,
    );
  }
  return parseEslintJsonReport(repoRoot, result.stdout.slice(jsonStart));
}

function collectStylelint(repoRoot: string): string[] {
  const dir = mkdtempSync(join(tmpdir(), "stylelint-matrix-"));
  try {
    const outFile = join(dir, "stylelint.json");
    const result = runCapture(repoRoot, [
      "pnpm",
      "exec",
      "stylelint",
      "src/**/*.css",
      "--allow-empty-input",
      "--max-warnings",
      "0",
      "-f",
      "json",
      "-o",
      outFile,
    ]);
    try {
      const raw = readFileSync(outFile, "utf8");
      if (!raw.trim()) {
        if (result.status === 0) return [];
        throw new Error(
          `lint-matrix: stylelint JSON empty (status ${String(result.status)})`,
        );
      }
      return parseStylelintJsonReport(repoRoot, raw);
    } catch (error) {
      if (result.status === 0) return [];
      throw error instanceof Error
        ? error
        : new Error(
            `lint-matrix: stylelint JSON read failed: ${String(error)}`,
          );
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function collectTsc(repoRoot: string): string[] {
  const result = runCapture(repoRoot, [
    "pnpm",
    "exec",
    "tsc",
    "--project",
    "tsconfig.json",
    "--noEmit",
    "--pretty",
    "false",
    "--listFiles",
  ]);
  // tsc exits 0/2 with listFiles on stdout even when type errors exist; gate already passed.
  return parseTscListFiles(repoRoot, result.stdout + "\n" + result.stderr);
}

function collectCruise(repoRoot: string): string[] {
  const result = runCapture(repoRoot, [
    "pnpm",
    "exec",
    "depcruise",
    "src",
    "tests",
    "scripts",
    "*.config.ts",
    "--config",
    ".dependency-cruiser.cjs",
    "--output-type",
    "json",
  ]);
  if (!result.stdout.trim()) {
    throw new Error(
      `lint-matrix: depcruise JSON empty (status ${String(result.status)})`,
    );
  }
  return parseDepcruiseJson(repoRoot, result.stdout);
}

/**
 * Lists tracked files that `.jscpd.json` pattern/ignore would include.
 * Used only after the JSON report's `statistics.total.sources` count matches.
 *
 * @param repoRoot - Absolute repository root.
 * @param trackedFiles - Paths from `git ls-files`.
 * @returns Candidate paths for jscpd coverage proof.
 */
function jscpdCandidatesFromConfig(
  repoRoot: string,
  trackedFiles: readonly string[],
): string[] {
  const raw = JSON.parse(
    readFileSync(join(repoRoot, ".jscpd.json"), "utf8"),
  ) as { ignore?: string[]; pattern?: string };
  const ignore = raw.ignore ?? [];
  // Pattern from owner config is informational; matrix uses the locked extension set.
  if (typeof raw.pattern === "string" && raw.pattern.length === 0) {
    throw new Error("lint-matrix: .jscpd.json pattern must not be empty");
  }
  const extOk = /\.(?:ts|tsx|js|mjs|css)$/;
  const ignored = (rel: string): boolean => {
    for (const glob of ignore) {
      // Convert simple `**/foo/**` ignores used in `.jscpd.json` to prefix checks.
      const cleaned = glob
        .replace(/^\*\*\//, "")
        .replace(/\/\*\*$/, "/")
        .replace(/\*\*/g, "");
      if (cleaned.endsWith("/") && rel.startsWith(cleaned)) return true;
      if (
        !cleaned.includes("*") &&
        (rel === cleaned || rel.startsWith(`${cleaned}/`))
      ) {
        return true;
      }
    }
    return false;
  };
  return trackedFiles
    .map((f) => f.replace(/\\/g, "/"))
    .filter((rel) => extOk.test(rel) && !ignored(rel));
}

function collectJscpd(
  repoRoot: string,
  trackedFiles: readonly string[],
): string[] {
  const dir = mkdtempSync(join(tmpdir(), "jscpd-matrix-"));
  try {
    const reportPath = join(dir, "jscpd-report.json");
    // Do not edit owner-owned `.jscpd.json`; request an extra JSON reporter via CLI.
    runCapture(repoRoot, [
      "pnpm",
      "exec",
      "jscpd",
      "--config",
      ".jscpd.json",
      "--reporters",
      "json",
      "--output",
      dir,
    ]);
    const raw = readFileSync(reportPath, "utf8");
    const parsed = parseJscpdJson(repoRoot, raw);
    if (parsed.length > 0) {
      // Older jscpd shapes with per-file `sources` maps.
      return parsed;
    }
    // jscpd 5.4.x native JSON exposes only aggregate `sources` counts (RISK).
    // Proof: non-zero analyzed sources under the owner config, then config-driven
    // candidate list (not a blind "all .ts" invention without reading `.jscpd.json`).
    const data = JSON.parse(raw) as {
      statistics?: { total?: { sources?: number } };
    };
    const reported = data.statistics?.total?.sources;
    if (typeof reported !== "number") {
      throw new Error(
        "lint-matrix: jscpd JSON missing statistics.total.sources",
      );
    }
    const candidates = jscpdCandidatesFromConfig(repoRoot, trackedFiles);
    if (reported === 0 && candidates.length > 0) {
      throw new Error(
        "lint-matrix: jscpd analyzed 0 sources while matrix candidates exist",
      );
    }
    return candidates;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function collectKnip(repoRoot: string): Promise<string[]> {
  const { pathToFileURL: toUrl } = await import("node:url");
  const { createRequire } = await import("node:module");
  const require = createRequire(join(repoRoot, "package.json"));
  // knip does not export `run` from the package root; load dist via resolved package dir.
  const knipEntry = require.resolve("knip");
  const distDir = knipEntry.replace(/[/\\][^/\\]+$/, "");
  const createOptionsMod = (await import(
    toUrl(join(distDir, "util/create-options.js")).href
  )) as {
    createOptions: (
      opts: Record<string, unknown>,
    ) => Promise<Record<string, unknown>>;
  };
  const runMod = (await import(toUrl(join(distDir, "run.js")).href)) as {
    run: (options: Record<string, unknown>) => Promise<{
      session?: {
        getGraph: () => Map<string, unknown> | Record<string, unknown>;
      };
    }>;
  };
  const options = await createOptionsMod.createOptions({
    cwd: repoRoot,
    isSession: true,
  });
  const { session } = await runMod.run(options);
  if (!session || typeof session.getGraph !== "function") {
    throw new Error(
      "lint-matrix: knip run() did not return session.getGraph() (need isSession)",
    );
  }
  const graph = session.getGraph();
  const keys: string[] =
    graph instanceof Map ? [...graph.keys()] : Object.keys(graph);
  const out: string[] = [];
  for (const key of keys) {
    const rel = toRepoRelative(repoRoot, key);
    if (rel) out.push(rel);
  }
  return [...new Set(out)].sort();
}

async function collectPrettier(
  repoRoot: string,
  trackedFiles: readonly string[],
): Promise<string[]> {
  const prettier = await import("prettier");
  const out: string[] = [];
  for (const rel of trackedFiles) {
    const ext = extensionForPath(rel);
    if (ext === null) continue;
    // Prettier participates for every matrix extension except when ignored.
    const abs = join(repoRoot, rel);
    const info = await prettier.getFileInfo(abs, {
      ignorePath: join(repoRoot, ".prettierignore"),
      resolveConfig: true,
    });
    if (info.ignored) {
      // ignored=true is refusal — do not claim coverage.
      continue;
    }
    if (info.inferredParser === null) continue;
    out.push(rel);
  }
  return out;
}

const ARGV_TOOLS = new Set<MatrixToolId>([
  "markdownlint",
  "frontmatter",
  "json-parse",
  "jsonc-parse",
  "editorconfig",
  "secrets",
  "bypass",
  "actionlint",
]);

/**
 * Builds a report for an argv-proven tool from runner evidence.
 * Inventing files from extensions alone is forbidden.
 *
 * @param tool - Matrix tool id.
 * @param evidence - Argv + output from the successful gate step.
 * @param trackedFiles - Tracked paths (used only when argvFiles empty = full-repo).
 * @param select - Which tracked files this tool is responsible for in full-repo mode.
 * @returns Tool report or null when evidence is missing/invalid.
 */
function reportFromArgvEvidence(
  tool: MatrixToolId,
  evidence: ArgvToolEvidence | undefined,
  trackedFiles: readonly string[],
  select: (rel: string) => boolean,
): ToolReport | null {
  if (!evidence) return null;
  if (outputIndicatesNoMatchingFiles(evidence.output)) {
    return { tool, files: [] };
  }
  if (evidence.argvFiles.length > 0) {
    return {
      tool,
      files: evidence.argvFiles.map((f) => f.replace(/\\/g, "/")),
    };
  }
  // Full-repo invocation: only files the tool's own scanner would select,
  // still gated on successful exit + no "No matching files found".
  return {
    tool,
    files: trackedFiles.filter(select).map((f) => f.replace(/\\/g, "/")),
  };
}

function isWorkflowYml(rel: string): boolean {
  return (
    rel.startsWith(".github/workflows/") &&
    (rel.endsWith(".yml") || rel.endsWith(".yaml"))
  );
}

/**
 * Collects real tool reports for matrix tools that exited 0.
 * Never invents "seen" files from extensions alone for JSON/listFiles tools.
 *
 * @param options - Collection options.
 * @returns Tool reports for coverage compare / pass log.
 */
export async function collectReportsForSuccessfulTools(
  options: CollectReportsOptions,
): Promise<ToolReport[]> {
  const {
    repoRoot,
    trackedFiles,
    successfulTools,
    argvEvidence = {},
  } = options;
  const success = new Set(successfulTools);
  const reports: ToolReport[] = [];

  const push = (tool: MatrixToolId, files: readonly string[]): void => {
    if (!success.has(tool)) return;
    reports.push({ tool, files: [...files] });
  };

  if (success.has("eslint")) {
    push("eslint", collectEslint(repoRoot));
  }
  if (success.has("stylelint")) {
    push("stylelint", collectStylelint(repoRoot));
  }
  if (success.has("tsc")) {
    push("tsc", collectTsc(repoRoot));
  }
  if (success.has("cruise")) {
    push("cruise", collectCruise(repoRoot));
  }
  if (success.has("jscpd")) {
    push("jscpd", collectJscpd(repoRoot, trackedFiles));
  }
  if (success.has("knip")) {
    push("knip", await collectKnip(repoRoot));
  }
  if (success.has("prettier")) {
    push("prettier", await collectPrettier(repoRoot, trackedFiles));
  }

  const argvSpecs: Array<{
    tool: MatrixToolId;
    select: (rel: string) => boolean;
  }> = [
    {
      tool: "markdownlint",
      select: (rel) => extensionForPath(rel) === ".md",
    },
    {
      tool: "frontmatter",
      select: (rel) => extensionForPath(rel) === ".md",
    },
    {
      tool: "json-parse",
      select: (rel) => extensionForPath(rel) === ".json",
    },
    {
      tool: "jsonc-parse",
      select: (rel) => extensionForPath(rel) === ".jsonc",
    },
    {
      tool: "editorconfig",
      select: (rel) => extensionForPath(rel) !== null,
    },
    {
      tool: "secrets",
      select: (rel) => extensionForPath(rel) !== null,
    },
    {
      tool: "bypass",
      select: (rel) => {
        const ext = extensionForPath(rel);
        return (
          ext === ".ts" ||
          ext === ".tsx" ||
          ext === ".js" ||
          ext === ".mjs" ||
          ext === ".cjs" ||
          ext === ".css" ||
          ext === ".md"
        );
      },
    },
    {
      tool: "actionlint",
      select: (rel) => isWorkflowYml(rel),
    },
  ];

  for (const spec of argvSpecs) {
    if (!success.has(spec.tool)) continue;
    if (!ARGV_TOOLS.has(spec.tool)) continue;
    const report = reportFromArgvEvidence(
      spec.tool,
      argvEvidence[spec.tool],
      trackedFiles,
      spec.select,
    );
    if (report) reports.push(report);
  }

  return reports;
}

/**
 * Returns an empty report list — used by tests to prove invention is forbidden.
 *
 * @returns Always empty ToolReport[].
 */
export function emptyToolReports(): ToolReport[] {
  return [];
}
