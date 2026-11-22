/**
 * @file Single source of truth for quality-gate checks and tier assignment.
 */

/** Gate tier: agent file scope, staged changes, or full CI. */
export type Tier = "0" | "1" | "2";

/** Parallel group for tier-2 orchestration (build and e2e run last). */
export type Tier2Group = "g1" | "g2" | "g3" | "build" | "e2e";

/** Registry row for one quality gate (command, tiers, path triggers). */
export type GateCheck = {
  /** Stable check id referenced from package scripts and hooks. */
  id: string;
  /** Canonical `package.json` script name when applicable. */
  script?: string;
  /** Full-repo argv spawned at tier 1/2 or when file scope is unavailable. */
  command: string[];
  /** Optional argv builder for tier 0 / selective tier 1 file runs. */
  fileCommand?: (files: string[]) => string[];
  /** Whether a changed path should select this check at tier 0/1. */
  pathMatch: (p: string) => boolean;
  /** Tiers that may run this check. */
  tiers: Tier[];
  /** When true, only auto-selected at tier 0 (not tier 1/2 by path alone). */
  tier0Only?: boolean;
  /** When true, always included at tier 2 regardless of changed paths. */
  alwaysTier2?: boolean;
  /** Participates in the next-typescript trigger set at tier 1. */
  triggerNextTs?: boolean;
  /** Tier-2 parallel batch label. */
  tier2Group?: Tier2Group;
  /** Approximate warm runtime in seconds (planning / docs). */
  costSec: number;
  /** Env var name for scoped path lists (e.g. TSDoc). */
  envKey?: string;
};

const SCRATCH_PREFIXES = [
  ".cursor/",
  ".agent/",
  ".agents/",
  ".tmp/",
  ".scratch/",
  ".artefacts/",
  ".USER/",
  "node_modules/",
  ".next/",
];

/**
 * Reports whether agent-editable paths may be file-scoped by eslint or prettier.
 *
 * @param p - Repo-relative path (callers must normalize absolute paths first).
 * @returns True when the path is not under scratch or build output prefixes.
 */
export function isLintableSourcePath(p: string): boolean {
  const rel = p.replace(/\\/g, "/");
  if (rel.startsWith("/") || /^[A-Za-z]:\//.test(rel)) {
    return false;
  }
  return !SCRATCH_PREFIXES.some((prefix) => rel.startsWith(prefix));
}

/**
 * Normalizes gate `--files` to existing repo-relative paths (drops scratch and out-of-tree).
 *
 * @param repoRoot - Absolute repository root.
 * @param files - Raw path list from CLI or hooks.
 * @param existsSync - Filesystem existence check (injectable for tests).
 * @returns Deduplicated relative paths safe to pass to checks.
 */
export function normalizeGateFiles(
  repoRoot: string,
  files: string[],
  existsSync: (path: string) => boolean,
): string[] {
  const root = repoRoot.replace(/\\/g, "/").replace(/\/$/, "");
  const out = new Set<string>();
  for (const raw of files) {
    if (typeof raw !== "string" || raw.trim() === "") continue;
    let rel = raw.replace(/\\/g, "/");
    if (rel.startsWith("/") || /^[A-Za-z]:\//.test(rel)) {
      if (!rel.startsWith(`${root}/`)) continue;
      rel = rel.slice(root.length + 1);
    }
    rel = rel.replace(/^\.\//, "");
    if (SCRATCH_PREFIXES.some((prefix) => rel.startsWith(prefix))) continue;
    const abs = `${root}/${rel}`;
    if (!existsSync(abs)) continue;
    out.add(rel);
  }
  return [...out].sort();
}

/**
 * Reports whether a path should be passed to ESLint file-scoped runs.
 *
 * @param p - Repo-relative path.
 * @returns True for JS/TS source extensions excluding declaration files.
 */
export function isEslintPath(p: string): boolean {
  return /\.[cm]?[jt]sx?$/.test(p) && !p.endsWith(".d.ts");
}

/**
 * Reports whether a path should be passed to Prettier file-scoped runs.
 *
 * @param p - Repo-relative path.
 * @returns True for supported formatting extensions.
 */
export function isPrettierPath(p: string): boolean {
  return /\.(?:[cm]?[jt]sx?|json|md|css|ya?ml|html)$/.test(p);
}

/**
 * Reports whether a markdown path participates in frontmatter gates.
 * `README.md` and `AGENTS.md` stay exempt here only (not from markdownlint).
 *
 * @param p - Repo-relative path.
 * @returns True for non-exempt project markdown under lintable trees.
 */
export function isMarkdownGatePath(p: string): boolean {
  if (!p.endsWith(".md")) return false;
  if (!isLintableSourcePath(p)) return false;
  if (p === "AGENTS.md") return false;
  if (/\/README\.md$/i.test(p) || p === "README.md") return false;
  if (p === "docs/agents" || p.startsWith("docs/agents/")) return false;
  return true;
}

/**
 * Reports whether a markdown path participates in markdownlint gates.
 * Includes `README.md` (unlike frontmatter).
 *
 * @param p - Repo-relative path.
 * @returns True for lintable project markdown.
 */
export function isMarkdownLintPath(p: string): boolean {
  if (!p.endsWith(".md") || !isLintableSourcePath(p)) return false;
  if (p === "docs/agents" || p.startsWith("docs/agents/")) return false;
  return true;
}

/**
 * Decides whether tier 1 should run the Next.js TypeScript gate from changed paths.
 *
 * @param files - Repo-relative changed paths.
 * @param readFile - Optional reader for file contents (used for `use client` detection).
 * @returns True when app routes or client components changed.
 */
export function shouldRunNextTypescript(
  files: string[],
  readFile?: (abs: string) => string | undefined,
): boolean {
  for (const rel of files) {
    if (rel.startsWith("src/app/")) return true;
    if (!/\.tsx?$/.test(rel) || rel.endsWith(".d.ts")) continue;
    if (!readFile) continue;
    const text = readFile(rel);
    if (text && /["']use client["']/.test(text)) return true;
  }
  return false;
}

/** Canonical gate definitions; package.json scripts must reference these ids. */
export const CHECKS: GateCheck[] = [
  {
    id: "prettier-check",
    script: "format:check",
    command: ["pnpm", "exec", "prettier", "--check", "."],
    fileCommand: (files) => ["pnpm", "exec", "prettier", "--check", ...files],
    pathMatch: (p) => isLintableSourcePath(p) && isPrettierPath(p),
    tiers: ["0"],
    tier0Only: true,
    costSec: 0.5,
  },
  {
    id: "prettier",
    script: "format:check",
    command: ["pnpm", "run", "format:check"],
    pathMatch: (p) => isLintableSourcePath(p) && isPrettierPath(p),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 4.5,
  },
  {
    id: "eslint",
    script: "lint:eslint",
    command: ["pnpm", "run", "lint:eslint"],
    fileCommand: (files) => [
      "pnpm",
      "exec",
      "eslint",
      "--max-warnings",
      "0",
      ...files.filter((f) => isLintableSourcePath(f) && isEslintPath(f)),
    ],
    pathMatch: (p) => isLintableSourcePath(p) && isEslintPath(p),
    tiers: ["0", "1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 11,
  },
  {
    id: "stylelint",
    script: "lint:style",
    command: ["pnpm", "run", "lint:style"],
    fileCommand: (files) => [
      "pnpm",
      "exec",
      "stylelint",
      "--allow-empty-input",
      "--max-warnings",
      "0",
      ...files.filter((f) => f.endsWith(".css") && isLintableSourcePath(f)),
    ],
    pathMatch: (p) => p.endsWith(".css") && isLintableSourcePath(p),
    tiers: ["0", "1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 0.9,
  },
  {
    id: "json-parse",
    script: "check:json-parse",
    command: ["pnpm", "run", "check:json-parse"],
    fileCommand: (files) => {
      const targets = files.filter(
        (p) =>
          (p.endsWith(".json") || p.endsWith(".jsonc")) &&
          isLintableSourcePath(p),
      );
      if (targets.length === 0) return [];
      // Full-repo checker (strict JSON + JSONC strip) — avoid naive JSON.parse on tsconfig.
      return ["pnpm", "run", "check:json-parse"];
    },
    pathMatch: (p) =>
      (p.endsWith(".json") || p.endsWith(".jsonc")) && isLintableSourcePath(p),
    tiers: ["0", "1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.2,
  },
  {
    id: "markdownlint",
    script: "lint:md",
    command: ["pnpm", "run", "lint:md"],
    fileCommand: (files) => [
      "pnpm",
      "exec",
      "markdownlint",
      ...files.filter((f) => isMarkdownLintPath(f)),
    ],
    pathMatch: (p) => isMarkdownLintPath(p),
    tiers: ["0", "1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 1,
  },
  {
    id: "frontmatter-file",
    command: ["pnpm", "exec", "tsx", "scripts/gates/frontmatter-files.ts"],
    fileCommand: (files) => [
      "pnpm",
      "exec",
      "tsx",
      "scripts/gates/frontmatter-files.ts",
      ...files,
    ],
    pathMatch: (p) => isMarkdownGatePath(p),
    tiers: ["0"],
    tier0Only: true,
    costSec: 0.3,
  },
  {
    id: "frontmatter",
    script: "check:frontmatter",
    command: ["pnpm", "run", "check:frontmatter"],
    pathMatch: (p) => isMarkdownGatePath(p),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.3,
  },
  {
    id: "tsc",
    script: "lint:types",
    command: ["pnpm", "run", "lint:types"],
    pathMatch: (p) =>
      /\.[cm]?[jt]sx?$/.test(p) ||
      p === "package.json" ||
      p === "pnpm-lock.yaml" ||
      p === "tsconfig.json" ||
      /\.config\.[cm]?[jt]s$/.test(p),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 1.7,
  },
  {
    id: "tsdoc",
    script: "check:tsdoc",
    command: ["pnpm", "run", "check:tsdoc"],
    pathMatch: (p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    envKey: "CHECK_TSDOC_PATHS",
    costSec: 1.2,
  },
  {
    id: "vitest-related",
    command: ["pnpm", "exec", "vitest", "related", "--run"],
    fileCommand: (files) => [
      "pnpm",
      "exec",
      "vitest",
      "related",
      "--run",
      ...files,
    ],
    pathMatch: (p) =>
      (p.startsWith("src/") && /\.tsx?$/.test(p)) ||
      (p.startsWith("tests/") && p.endsWith(".test.ts")),
    tiers: ["1"],
    costSec: 6,
  },
  {
    id: "vitest-file",
    command: ["pnpm", "exec", "vitest", "run"],
    fileCommand: (files) => ["pnpm", "exec", "vitest", "run", ...files],
    pathMatch: (p) => p.startsWith("tests/") && p.endsWith(".test.ts"),
    tiers: ["0"],
    tier0Only: true,
    costSec: 2,
  },
  {
    id: "app-routes",
    script: "check:app-routes",
    command: ["pnpm", "run", "check:app-routes"],
    pathMatch: (p) => p.startsWith("src/app/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "layout-shell",
    script: "check:layout-shell",
    command: ["pnpm", "run", "check:layout-shell"],
    pathMatch: (p) => p.startsWith("src/app/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "template-routes",
    script: "check:template-routes",
    command: ["pnpm", "run", "check:template-routes"],
    pathMatch: (p) => p.startsWith("src/ui/components/templates/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "logic-layout",
    script: "check:logic-layout",
    command: ["pnpm", "run", "check:logic-layout"],
    pathMatch: (p) => p.startsWith("src/logic/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "contracts-layout",
    script: "check:contracts-layout",
    command: ["pnpm", "run", "check:contracts-layout"],
    pathMatch: (p) => p.startsWith("src/contracts/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "placement-rules",
    script: "check:placement-rules",
    command: ["pnpm", "run", "check:placement-rules"],
    pathMatch: (p) => p.startsWith("src/ui/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.23,
  },
  {
    id: "content-layout",
    script: "check:content-layout",
    command: ["pnpm", "run", "check:content-layout"],
    pathMatch: (p) => p.startsWith("content/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.3,
  },
  {
    id: "cruise",
    script: "cruise",
    command: ["pnpm", "run", "cruise"],
    pathMatch: (p) =>
      p.startsWith("src/") ||
      p.startsWith("tests/") ||
      p.startsWith("scripts/") ||
      /\.config\.ts$/.test(p),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 0.9,
  },
  {
    id: "next-typescript",
    script: "check:next-typescript",
    command: ["pnpm", "run", "check:next-typescript"],
    pathMatch: () => false,
    tiers: ["1", "2"],
    alwaysTier2: true,
    triggerNextTs: true,
    tier2Group: "g3",
    costSec: 94,
  },
  {
    id: "css-unused",
    script: "lint:css-unused",
    command: ["pnpm", "run", "lint:css-unused"],
    pathMatch: (p) => p.endsWith(".css"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 0.23,
  },
  {
    id: "audit-design-tokens",
    script: "audit:design-tokens",
    command: ["pnpm", "run", "audit:design-tokens"],
    pathMatch: (p) => p.endsWith(".css") || p.startsWith("src/ui/CSS/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 0.3,
  },
  {
    id: "audit-localize",
    script: "audit:localize",
    command: ["pnpm", "run", "audit:localize"],
    pathMatch: (p) => p.startsWith("content/") && p.endsWith(".json"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 0.4,
  },
  {
    id: "test-audit",
    script: "test:audit",
    command: ["pnpm", "run", "test:audit"],
    pathMatch: (p) => p.startsWith("content/") && p.endsWith(".json"),
    tiers: ["1"],
    costSec: 1,
  },
  {
    id: "knip",
    script: "lint:knip",
    command: ["pnpm", "run", "lint:knip"],
    pathMatch: (p) =>
      p === "package.json" ||
      p === "pnpm-lock.yaml" ||
      p === "knip.jsonc" ||
      p === "tsconfig.json" ||
      /\.config\.[cm]?[jt]s$/.test(p),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 1,
  },
  {
    id: "jscpd",
    script: "lint:dup",
    command: ["pnpm", "run", "lint:dup"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g2",
    costSec: 0.1,
  },
  {
    id: "bypass",
    script: "check:bypass-annotations",
    command: ["pnpm", "run", "check:bypass-annotations"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.26,
  },
  {
    id: "secrets",
    script: "check:secrets",
    command: ["pnpm", "run", "check:secrets"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.4,
  },
  {
    id: "editorconfig",
    script: "check:editorconfig",
    command: ["pnpm", "run", "check:editorconfig"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.4,
  },
  {
    id: "actionlint",
    script: "check:actionlint",
    command: ["pnpm", "run", "check:actionlint"],
    pathMatch: (p) => p.startsWith(".github/workflows/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 1.5,
  },
  {
    id: "commitlint",
    script: "check:commitlint",
    command: ["pnpm", "run", "check:commitlint"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.3,
  },
  {
    id: "test-assertion-floor",
    script: "check:test-assertion-floor",
    command: ["pnpm", "run", "check:test-assertion-floor"],
    pathMatch: (p) => p.startsWith("tests/"),
    tiers: ["1", "2"],
    alwaysTier2: true,
    tier2Group: "g1",
    costSec: 0.25,
  },
  {
    id: "test-coverage",
    script: "test:coverage",
    command: ["pnpm", "run", "test:coverage"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g3",
    costSec: 6.5,
  },
  {
    id: "coverage-floor",
    script: "check:coverage-floor",
    command: ["pnpm", "run", "check:coverage-floor"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "g3",
    costSec: 0.3,
  },
  {
    id: "build",
    script: "build",
    command: ["pnpm", "run", "build"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "build",
    costSec: 60,
  },
  {
    id: "e2e",
    script: "test:e2e",
    command: ["pnpm", "run", "test:e2e"],
    pathMatch: () => false,
    tiers: ["2"],
    alwaysTier2: true,
    tier2Group: "e2e",
    costSec: 60,
  },
];

/** Former `check:light` member ids for regression superset tests. */
export const LEGACY_CHECK_LIGHT_IDS = [
  "eslint",
  "prettier",
  "stylelint",
  "css-unused",
  "tsc",
  "next-typescript",
  "knip",
  "jscpd",
  "cruise",
  "test-assertion-floor",
  "bypass",
  "test-coverage",
  "coverage-floor",
  "tsdoc",
  "content-layout",
  "app-routes",
  "layout-shell",
  "template-routes",
  "logic-layout",
  "contracts-layout",
  "placement-rules",
  "markdownlint",
] as const;

/**
 * Fast static gates for the Husky pre-commit hook: lint, formatting, types,
 * dead code, duplication, layering, secrets and bypass scans on the whole repo.
 * No tests, coverage, build or e2e; pre-push and CI still run full tier 2.
 */
export const COMMIT_CHECK_IDS = [
  "eslint",
  "prettier",
  "stylelint",
  "css-unused",
  "audit-design-tokens",
  "tsc",
  "tsdoc",
  "knip",
  "jscpd",
  "cruise",
  "markdownlint",
  "json-parse",
  "secrets",
  "editorconfig",
  "bypass",
  "test-assertion-floor",
] as const;

/** Gate ids that tier 2 must include beyond the legacy light set. */
export const TIER2_EXTRA_IDS = [
  "frontmatter",
  "audit-localize",
  "audit-design-tokens",
  "json-parse",
  "secrets",
  "editorconfig",
  "actionlint",
  "commitlint",
  "build",
  "e2e",
] as const;

/**
 * Looks up a gate definition by id.
 *
 * @param id - Registry check id.
 * @returns The matching row, if any.
 */
export function getCheck(id: string): GateCheck | undefined {
  return CHECKS.find((c) => c.id === id);
}
