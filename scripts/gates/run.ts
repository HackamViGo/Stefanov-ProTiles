/**
 * @file Executes quality gates from the registry by tier or light profile.
 */

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CHECKS,
  LEGACY_CHECK_LIGHT_IDS,
  normalizeGateFiles,
  shouldRunNextTypescript,
  type GateCheck,
  type Tier,
  type Tier2Group,
} from "./registry";

const repoRoot = process.cwd();

interface GateResult {
  id: string;
  exitCode: number;
  output: string;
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
}

function runCommand(
  id: string,
  argv: string[],
  extraEnv: Record<string, string> = {},
): Promise<GateResult> {
  return new Promise((resolve) => {
    const child = spawn(argv[0] ?? "false", argv.slice(1), {
      cwd: repoRoot,
      env: { ...process.env, ...extraEnv },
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
    if (argv.length > 0 && argv[argv.length - 1]?.startsWith("-")) {
      return { argv: ["node", "--eval", "process.exit(0)"], env };
    }
    if (check.id === "eslint" && !argv.some((a) => /\.[cm]?[jt]sx?$/.test(a))) {
      return { argv: ["node", "--eval", "process.exit(0)"], env };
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

function selectLightProfile(): GateCheck[] {
  return LEGACY_CHECK_LIGHT_IDS.map((id) => {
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
      const { argv, env } = buildInvocation(check, files, tier);
      process.stderr.write(`gates: start ${check.id}\n`);
      const result = await runCommand(check.id, argv, env);
      process.stderr.write(
        `gates: ${result.exitCode === 0 ? "ok" : "FAIL"} ${check.id}\n`,
      );
      return result;
    }),
  );
}

async function runGrouped(
  checks: GateCheck[],
  files: string[],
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
    process.stderr.write("gates: e2e (same build)\n");
    all.push(...(await runParallel(byGroup.e2e, files, "2")));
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

Profiles:
  light  Former check:light members on the full repo (no build/e2e)
`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  if (args.profile === "light") {
    const checks = selectLightProfile();
    process.stderr.write(
      `gates: profile=light checks=${checks.map((c) => c.id).join(",")}\n`,
    );
    const results = await runGrouped(checks, []);
    printFailures(results);
    process.exit(results.some((r) => r.exitCode !== 0) ? 1 : 0);
  }

  const tier = args.tier;
  if (tier !== "0" && tier !== "1" && tier !== "2") {
    process.stderr.write("gates: --tier=0|1|2 or --profile=light required\n");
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
