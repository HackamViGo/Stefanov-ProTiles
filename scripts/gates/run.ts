/**
 * @file Executes quality gates from the registry by tier or light profile.
 */

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  collectReportsForSuccessfulTools,
  listTrackedFiles,
  type ArgvToolEvidence,
} from "../lint-matrix/collect-reports";
import { findCoverageHoles, type MatrixToolId } from "../lint-matrix/coverage";
import {
  DEFAULT_PASS_LOG_REL,
  writePassLogIfComplete,
} from "../lint-matrix/write-pass-log";
import {
  CHECKS,
  COMMIT_CHECK_IDS,
  LEGACY_CHECK_LIGHT_IDS,
  normalizeGateFiles,
  shouldRunNextTypescript,
  type GateCheck,
  type Tier,
  type Tier2Group,
} from "./registry";
import { applyPlaywrightBrowsersPathOverride } from "./resolvePlaywrightBrowsersPath";

const repoRoot = process.cwd();

interface GateResult {
  id: string;
  exitCode: number;
  output: string;
  /** File paths passed on argv when the check was file-scoped. */
  argvFiles?: string[];
}

interface ParsedArgs {
  help?: boolean;
  gitStaged?: boolean;
  fallbackAll?: boolean;
  all?: boolean;
  tier?: string;
  profile?: string;
  files: string[];
  _: string[];
}

interface SelectChecksOpts {
  all?: boolean;
}

interface Invocation {
  argv: string[];
  env: Record<string, string>;
  skip?: boolean;
}

const MATRIX_TOOL_BY_CHECK: Record<string, MatrixToolId[]> = {
  eslint: ["eslint"],
  prettier: ["prettier"],
  "prettier-check": ["prettier"],
  tsc: ["tsc"],
  knip: ["knip"],
  jscpd: ["jscpd"],
  cruise: ["cruise"],
  stylelint: ["stylelint"],
  markdownlint: ["markdownlint"],
  frontmatter: ["frontmatter"],
  "frontmatter-file": ["frontmatter"],
  "json-parse": ["json-parse", "jsonc-parse"],
  editorconfig: ["editorconfig"],
  secrets: ["secrets"],
  bypass: ["bypass"],
  actionlint: ["actionlint"],
};

/**
 * Builds env for a gate child without inherited git-hook directory overrides.
 *
 * @param extraEnv - Check-specific overrides.
 * @returns Env for spawn.
 */
function gateChildEnv(
  extraEnv: Record<string, string> = {},
): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, ...extraEnv };
  delete env["GIT_DIR"];
  delete env["GIT_WORK_TREE"];
  delete env["GIT_INDEX_FILE"];
  delete env["GIT_COMMON_DIR"];
  delete env["GIT_OBJECT_DIRECTORY"];
  delete env["GIT_ALTERNATE_OBJECT_DIRECTORIES"];
  return env;
}

function runCommand(
  id: string,
  argv: string[],
  extraEnv: Record<string, string> = {},
): Promise<GateResult> {
  return new Promise((resolve) => {
    const child = spawn(argv[0] ?? "false", argv.slice(1), {
      cwd: repoRoot,
      env: gateChildEnv(extraEnv),
      shell: false,
    });
    let output = "";
    child.stdout.on("data", (chunk: Buffer | string) => {
      output += String(chunk);
    });
    child.stderr.on("data", (chunk: Buffer | string) => {
      output += String(chunk);
    });
    child.on("error", (err) => {
      resolve({ id, exitCode: 1, output: String(err) });
    });
    child.on("close", (code) => {
      resolve({ id, exitCode: code ?? 1, output });
    });
  });
}

function parseArgs(argv: string[]): ParsedArgs {
  const out: ParsedArgs = { files: [], _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i] ?? "";
    if (a === "--help" || a === "-h") {
      out.help = true;
      continue;
    }
    if (a === "--git-staged") {
      out.gitStaged = true;
      continue;
    }
    if (a === "--fallback-all") {
      out.fallbackAll = true;
      continue;
    }
    if (a === "--all") {
      out.all = true;
      continue;
    }
    if (a.startsWith("--tier=")) {
      out.tier = a.slice("--tier=".length);
      continue;
    }
    if (a === "--tier") {
      out.tier = argv[++i] ?? "";
      continue;
    }
    if (a.startsWith("--profile=")) {
      out.profile = a.slice("--profile=".length);
      continue;
    }
    if (a === "--profile") {
      out.profile = argv[++i] ?? "";
      continue;
    }
    if (a.startsWith("--files=")) {
      out.files = a
        .slice("--files=".length)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      continue;
    }
    if (a === "--files") {
      out.files = (argv[++i] ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      continue;
    }
    out._.push(a);
  }
  return out;
}

function gitStagedFiles(): string[] {
  const r = spawnSync(
    "git",
    ["diff", "--cached", "--name-only", "--diff-filter=ACM"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  if (r.status !== 0) return [];
  return r.stdout
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Refuses pre-commit when the worktree has unstaged or untracked paths.
 * Full tier-2 check must see a clean index matching HEAD for non-staged noise.
 */
function assertPreCommitWorktreeClean(): void {
  if (process.env["GIT_HOOK"] !== "pre-commit") return;

  const unstaged = spawnSync("git", ["diff", "--name-only"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  const untracked = spawnSync(
    "git",
    ["ls-files", "--others", "--exclude-standard"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  const dirty = [
    ...(unstaged.stdout || "").split("\n"),
    ...(untracked.stdout || "").split("\n"),
  ]
    .map((line) => line.trim())
    .filter(Boolean);
  if (dirty.length === 0) return;

  process.stderr.write(
    "gates: pre-commit refused — unstaged or untracked paths present:\n",
  );
  for (const line of dirty.slice(0, 40)) {
    process.stderr.write(`  ${line}\n`);
  }
  if (dirty.length > 40) {
    process.stderr.write(`  … and ${String(dirty.length - 40)} more\n`);
  }
  process.stderr.write(
    "Stage or discard them, then re-run the commit (full `pnpm run check`).\n",
  );
  process.exit(1);
}

function buildInvocation(
  check: GateCheck,
  files: string[],
  tier: Tier,
): Invocation {
  const env: Record<string, string> = {};
  const fileScopedIds = new Set([
    "prettier-check",
    "eslint",
    "stylelint",
    "json-parse",
    "frontmatter-file",
    "markdownlint",
    "vitest-related",
    "vitest-file",
  ]);
  if (
    check.fileCommand &&
    files.length > 0 &&
    (tier === "0" || (tier === "1" && fileScopedIds.has(check.id)))
  ) {
    const argv = check.fileCommand(files);
    // No silent process.exit(0): skip invoke when the filtered file list is empty.
    if (argv.length === 0) {
      return { argv: [], env, skip: true };
    }
    if (argv.length > 0 && argv[argv.length - 1]?.startsWith("-")) {
      return { argv: [], env, skip: true };
    }
    if (check.id === "eslint" && !argv.some((a) => /\.[cm]?[jt]sx?$/.test(a))) {
      return { argv: [], env, skip: true };
    }
    return { argv, env };
  }
  if (check.envKey && files.length > 0 && check.id === "tsdoc") {
    env[check.envKey] = files
      .filter((p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts"))
      .join(",");
  }
  return { argv: check.command, env };
}

function selectChecks(
  files: string[],
  tier: Tier,
  opts: SelectChecksOpts,
): GateCheck[] {
  const readFile = (rel: string): string | undefined => {
    try {
      return fs.readFileSync(path.join(repoRoot, rel), "utf8");
    } catch {
      return undefined;
    }
  };
  const nextTs = shouldRunNextTypescript(files, readFile);
  const selected: GateCheck[] = [];

  for (const check of CHECKS) {
    if (!check.tiers.includes(tier)) continue;
    if (check.tier0Only && tier !== "0") continue;

    if (tier === "2") {
      selected.push(check);
      continue;
    }

    if (tier === "0") {
      if (check.fileCommand && files.some((f) => check.pathMatch(f))) {
        selected.push(check);
      }
      continue;
    }

    if (opts.all) {
      if (check.id === "vitest-related" || check.id === "vitest-file") continue;
      if (check.id === "test-audit") continue;
      selected.push(check);
      continue;
    }

    if (check.id === "next-typescript") {
      if (nextTs) selected.push(check);
      continue;
    }

    if (files.some((f) => check.pathMatch(f))) {
      selected.push(check);
    }
  }

  const seen = new Set<string>();
  return selected.filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });
}

function selectProfile(ids: readonly string[]): GateCheck[] {
  return ids.map((id) => {
    const check = CHECKS.find((c) => c.id === id);
    if (!check) throw new Error(`gates: missing registry id ${id}`);
    return check;
  });
}

function resolveGroup(check: GateCheck): Tier2Group {
  if (check.tier2Group) return check.tier2Group;
  if (
    ["next-typescript", "test-coverage", "coverage-floor"].includes(check.id)
  ) {
    return "g3";
  }
  if (
    [
      "eslint",
      "prettier",
      "stylelint",
      "css-unused",
      "tsc",
      "knip",
      "jscpd",
      "cruise",
      "tsdoc",
      "audit-localize",
      "audit-design-tokens",
    ].includes(check.id)
  ) {
    return "g2";
  }
  if (check.id === "build") return "build";
  if (check.id === "e2e") return "e2e";
  return "g1";
}

function printFailures(results: GateResult[]): void {
  const failed = results.filter((r) => r.exitCode !== 0);
  if (failed.length === 0) return;
  process.stderr.write("\nGate failures (all):\n");
  for (const f of failed) {
    process.stderr.write(`\n=== ${f.id} (exit ${String(f.exitCode)}) ===\n`);
    const tail = f.output.length > 4000 ? f.output.slice(-4000) : f.output;
    process.stderr.write(tail);
    if (!tail.endsWith("\n")) process.stderr.write("\n");
  }
  process.stderr.write(
    `\ngates: ${String(failed.length)} check(s) failed: ${failed.map((f) => f.id).join(", ")}\n`,
  );
  process.stderr.write(
    "Fix the named check(s) and files above. Do not run `pnpm run check` unless you need the full tier-2 gate.\n",
  );
}

async function runParallel(
  checks: GateCheck[],
  files: string[],
  tier: Tier,
): Promise<GateResult[]> {
  return Promise.all(
    checks.map(async (check) => {
      const { argv, env, skip } = buildInvocation(check, files, tier);
      if (skip) {
        process.stderr.write(`gates: skip ${check.id} (no matching files)\n`);
        return { id: check.id, exitCode: 0, output: "skipped: no files" };
      }
      process.stderr.write(`gates: start ${check.id}\n`);
      const result = await runCommand(check.id, argv, env);
      process.stderr.write(
        `gates: ${result.exitCode === 0 ? "ok" : "FAIL"} ${check.id}\n`,
      );
      const argvFiles = argv.filter(
        (a) => !a.startsWith("-") && /\.\w+$/.test(a),
      );
      return { ...result, argvFiles };
    }),
  );
}

function successfulMatrixTools(results: GateResult[]): MatrixToolId[] {
  const successful: MatrixToolId[] = [];
  for (const result of results) {
    if (result.exitCode !== 0) continue;
    const tools = MATRIX_TOOL_BY_CHECK[result.id];
    if (tools) successful.push(...tools);
  }
  return successful;
}

function argvEvidenceFromResults(
  results: GateResult[],
): Partial<Record<MatrixToolId, ArgvToolEvidence>> {
  const evidence: Partial<Record<MatrixToolId, ArgvToolEvidence>> = {};
  for (const result of results) {
    if (result.exitCode !== 0) continue;
    const tools = MATRIX_TOOL_BY_CHECK[result.id];
    if (!tools) continue;
    for (const tool of tools) {
      evidence[tool] = {
        argvFiles: result.argvFiles ?? [],
        output: result.output,
      };
    }
  }
  return evidence;
}

async function collectMatrixCoverageContext(results: GateResult[]): Promise<{
  successful: MatrixToolId[];
  tracked: string[];
  reports: Awaited<ReturnType<typeof collectReportsForSuccessfulTools>>;
}> {
  const successful = successfulMatrixTools(results);
  const tracked = listTrackedFiles(repoRoot);
  const reports = await collectReportsForSuccessfulTools({
    repoRoot,
    trackedFiles: tracked,
    successfulTools: successful,
    argvEvidence: argvEvidenceFromResults(results),
  });
  return { successful, tracked, reports };
}

async function assertMatrixBeforeCoverage(
  results: GateResult[],
): Promise<GateResult | undefined> {
  const { successful, tracked, reports } =
    await collectMatrixCoverageContext(results);
  const holes = findCoverageHoles(tracked, reports);
  const ranTools = new Set(successful);
  const relevant = holes.filter((h) => ranTools.has(h.missingTool));
  if (relevant.length === 0) return undefined;
  const detail = relevant
    .slice(0, 30)
    .map((h) => `${h.file} missing ${h.missingTool}`)
    .join("\n");
  return {
    id: "lint-matrix",
    exitCode: 1,
    output: `lint-matrix: ${String(relevant.length)} coverage hole(s)\n${detail}`,
  };
}

async function writePassLogAfterSuccess(
  results: GateResult[],
): Promise<GateResult | undefined> {
  const { tracked, reports } = await collectMatrixCoverageContext(results);
  try {
    writePassLogIfComplete(tracked, reports, repoRoot);
    process.stderr.write("gates: wrote .tmp/lint-pass-log.md\n");
    return undefined;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      id: "lint-pass-log",
      exitCode: 1,
      output: `gates: pass-log failed: ${message}`,
    };
  }
}

function deleteStalePassLog(): void {
  const abs = path.join(repoRoot, DEFAULT_PASS_LOG_REL);
  try {
    fs.unlinkSync(abs);
    process.stderr.write("gates: deleted stale .tmp/lint-pass-log.md\n");
  } catch {
    // absent is fine
  }
}

async function runGrouped(
  checks: GateCheck[],
  files: string[],
  options: { writePassLog?: boolean } = {},
): Promise<GateResult[]> {
  const byGroup: Record<Tier2Group, GateCheck[]> = {
    g1: [],
    g2: [],
    g3: [],
    build: [],
    e2e: [],
  };
  for (const check of checks) {
    byGroup[resolveGroup(check)].push(check);
  }

  const all: GateResult[] = [];

  for (const group of ["g1", "g2", "g3"] as const) {
    const batch = byGroup[group];
    if (batch.length === 0) continue;
    process.stderr.write(
      `gates: group ${group} (${String(batch.length)} checks)\n`,
    );

    if (group === "g3") {
      const coverage = batch.find((c) => c.id === "test-coverage");
      const floor = batch.find((c) => c.id === "coverage-floor");
      const rest = batch.filter(
        (c) => c.id !== "test-coverage" && c.id !== "coverage-floor",
      );
      all.push(...(await runParallel(rest, files, "2")));

      const matrixFailure = await assertMatrixBeforeCoverage(all);
      if (matrixFailure) {
        all.push(matrixFailure);
        process.stderr.write("gates: FAIL lint-matrix (before vitest)\n");
        return all;
      }

      if (coverage) {
        const cov = await runParallel([coverage], files, "2");
        all.push(...cov);
        if (cov[0]?.exitCode === 0 && floor) {
          all.push(...(await runParallel([floor], files, "2")));
        } else if (floor) {
          all.push({
            id: floor.id,
            exitCode: 1,
            output: "skipped: test-coverage failed",
          });
        }
      } else if (floor) {
        all.push(...(await runParallel([floor], files, "2")));
      }
      continue;
    }

    all.push(...(await runParallel(batch, files, "2")));
  }

  if (all.some((r) => r.exitCode !== 0)) return all;

  if (byGroup.build.length > 0) {
    process.stderr.write("gates: build\n");
    all.push(...(await runParallel(byGroup.build, files, "2")));
    if (all.some((r) => r.exitCode !== 0)) return all;
  }

  if (byGroup.e2e.length > 0) {
    applyPlaywrightBrowsersPathOverride();
    process.stderr.write("gates: e2e (same build)\n");
    all.push(...(await runParallel(byGroup.e2e, files, "2")));
  }

  // The pass log certifies the whole lint matrix, which only the full tier-2
  // gate covers; the fast commit profile opts out of it.
  if ((options.writePassLog ?? true) && !all.some((r) => r.exitCode !== 0)) {
    const passLogFailure = await writePassLogAfterSuccess(all);
    if (passLogFailure) {
      all.push(passLogFailure);
      process.stderr.write("gates: FAIL lint-pass-log\n");
    }
  }

  return all;
}

function printHelp(): void {
  process.stdout.write(`Usage:
  pnpm exec tsx scripts/gates/run.ts --tier=0 --files=<paths>
  pnpm exec tsx scripts/gates/run.ts --tier=1 --files=<paths>
  pnpm exec tsx scripts/gates/run.ts --tier=1 --git-staged [--fallback-all]
  pnpm exec tsx scripts/gates/run.ts --tier=2
  pnpm exec tsx scripts/gates/run.ts --profile=light
  pnpm exec tsx scripts/gates/run.ts --profile=commit

Profiles:
  light   Former check:light members on the full repo (no build/e2e)
  commit  Fast static gates for Husky pre-commit (eslint, knip, jscpd, tsc, …; no tests/build/e2e)
`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  deleteStalePassLog();
  assertPreCommitWorktreeClean();

  if (args.profile === "light" || args.profile === "commit") {
    const profile = args.profile;
    const checks = selectProfile(
      profile === "commit" ? COMMIT_CHECK_IDS : LEGACY_CHECK_LIGHT_IDS,
    );
    process.stderr.write(
      `gates: profile=${profile} checks=${checks.map((c) => c.id).join(",")}\n`,
    );
    const results = await runGrouped(checks, [], {
      writePassLog: profile !== "commit",
    });
    printFailures(results);
    process.exit(results.some((r) => r.exitCode !== 0) ? 1 : 0);
  }

  const tier = args.tier;
  if (tier !== "0" && tier !== "1" && tier !== "2") {
    process.stderr.write(
      "gates: --tier=0|1|2 or --profile=light|commit required\n",
    );
    printHelp();
    process.exit(2);
  }

  let files = args.files;
  if (args.gitStaged) {
    files = gitStagedFiles();
  }
  if (files.length === 0 && args._.length > 0) {
    files = args._;
  }
  files = normalizeGateFiles(repoRoot, files, (p) => fs.existsSync(p));

  let useAll = Boolean(args.all) || tier === "2";
  if (tier === "1" && files.length === 0 && args.fallbackAll) {
    useAll = true;
  }

  if (tier === "0" && files.length === 0) {
    process.stderr.write("gates: tier 0 requires --files\n");
    process.exit(2);
  }

  const checks = selectChecks(files, tier, { all: useAll });
  process.stderr.write(
    `gates: tier=${tier} files=${String(files.length)} checks=${checks.map((c) => c.id).join(",") || "(none)"}\n`,
  );

  if (checks.length === 0) {
    process.stderr.write("gates: nothing to run\n");
    process.exit(0);
  }

  // Tier 2 matrix tools must never silently skip with an empty file list.
  if (tier === "2") {
    for (const check of checks) {
      if (!MATRIX_TOOL_BY_CHECK[check.id]) continue;
      if (!check.fileCommand) continue;
      // Full-repo command path is used at tier 2; empty argv is not expected.
      if (check.command.length === 0) {
        process.stderr.write(
          `gates: matrix tool ${check.id} has empty command at tier 2\n`,
        );
        process.exit(1);
      }
    }
  }

  const results =
    tier === "2"
      ? await runGrouped(checks, files)
      : await runParallel(checks, files, tier);

  printFailures(results);
  process.exit(results.some((r) => r.exitCode !== 0) ? 1 : 0);
}

const entry = process.argv[1];
if (
  entry !== undefined &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(entry)
) {
  main().catch((err: unknown) => {
    process.stderr.write(`gates: ${String(err)}\n`);
    process.exit(1);
  });
}
