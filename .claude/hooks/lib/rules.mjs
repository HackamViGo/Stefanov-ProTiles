// Shared rules for the Claude Code hooks and the gate-adr check. Single
// source of truth. Owned by the repo owner. Agents must not edit this file.

import { homedir } from "node:os";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// This file lives at <repo>/.claude/hooks/lib, also inside a git worktree.
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export const PROTECTED = [
  /^eslint\.config\.mjs$/,
  /^\.dependency-cruiser\.cjs$/,
  /^vitest\.config\.ts$/,
  /^playwright\.config\.ts$/,
  /^knip\.jsonc?$/,
  /^\.jscpd\.json$/,
  /^stylelint\.config\.mjs$/,
  /^commitlint\.config\.mjs$/,
  /^\.markdownlint[^/]*$/,
  /^\.prettierrc\.json$/,
  /^\.editorconfig$/,
  /^tsconfig[^/]*\.json$/,
  /^package\.json$/,
  /^pnpm-workspace\.yaml$/,
  /^vercel\.json$/,
  /^(\.github\/)?CODEOWNERS$/,
  // WHY: the gate covers only the settings and the hooks. Instruction text
  // (CLAUDE.md, .claude/rules, agents, skills, lead.md) is not a gate and
  // needs no ADR per edit; the new ADR records this narrowing.
  /^\.claude\/(settings\.json$|hooks\/)/,
  /^\.husky\//,
  /^\.github\//,
  /^scripts\/checks\//,
  /^tests\/checks\//,
];

/**
 * Owner documents: the contract and the agent instructions. Only the owner
 * and the lead (Claude Code) change them. `checkShellWrite` blocks shell
 * writes to them when asked to. gate-adr does not read this list.
 */
export const OWNER_DOCS = [
  /^SPEC\.md$/,
  /^AGENTS\.md$/,
  /^CLAUDE\.md$/,
  /^docs\/reference\/[^/]+-spec\.md$/,
  /^docs\/reference\/gates\.md$/,
  /^docs\/adrs\//,
];

/** Repo-relative POSIX path, or null when the path is outside this repo. */
export function toRepoPath(path) {
  const raw = String(path || "").replace(/\\/g, "/");
  if (!raw) return null;
  const abs = isAbsolute(raw) ? raw : resolve(REPO_ROOT, raw);
  const rel = relative(REPO_ROOT, abs).replace(/\\/g, "/");
  if (rel.startsWith("..") || isAbsolute(rel)) return legacyRepoPath(raw);
  return rel;
}

// Path in another checkout (for example a sibling worktree): strip up to a
// known top-level marker, as the first version of this guard did.
function legacyRepoPath(raw) {
  // The user-level Claude folder (~/.claude: orchestrator memory, transcripts)
  // is not a checkout of this repo; never map it onto the protected .claude/.
  if (raw.startsWith(`${homedir().replace(/\\/g, "/")}/.claude/`)) return null;
  const m = raw.match(
    /\/(\.claude|\.github|\.husky|scripts\/checks|tests\/checks|docs\/(?:adrs|reference))\/.*$/,
  );
  return m ? m[0].slice(1) : null;
}

const matches = (list, path) => {
  const rel = toRepoPath(path);
  return rel !== null && list.some((re) => re.test(rel));
};

export const isProtected = (path) => matches(PROTECTED, path);
export const isOwnerDoc = (path) => matches(OWNER_DOCS, path);

// Shell commands nobody may run (agents and orchestrator alike).
export const FORBIDDEN_SHELL = [
  [/--no-verify\b/, "git --no-verify is forbidden"],
  [
    /\bgit\s+push\b[^\n]*(--force|--force-with-lease|\s-f\b)/,
    "force push is forbidden",
  ],
  [
    /\bgit\s+push\b[^\n]*\b(origin\s+)?(HEAD:)?(refs\/heads\/)?main\b/,
    "push to main is forbidden",
  ],
  [/\bgit\s+reset\s+--hard\b/, "git reset --hard is forbidden"],
  [/\bgit\s+clean\s+-[a-z]*f/, "git clean -f is forbidden"],
  [
    /\bgit\s+push\b[^\n]*--delete\b|\bgit\s+push\s+\S+\s+:\S+/,
    "deleting remote branches is forbidden",
  ],
  [/\bgit\s+branch\s+-D\s+(main|dev)\b/, "deleting main/dev is forbidden"],
  [
    /\bgh\s+(auth|pr\s+merge|repo\s+delete)\b/,
    "gh auth/merge/delete is forbidden",
  ],
  [/\b(GITHUB_TOKEN|GH_TOKEN)\b/, "GitHub tokens must not be used by agents"],
  [/\.USER\b/, ".USER/ is private"],
  [/\brm\s+-[a-z]*r[a-z]*f?\s+(\/|~|\.\s|\.$|\.git\b)/, "dangerous rm"],
  [/\bchmod\s+-R\b|\bchown\b/, "chmod -R / chown are owner-only"],
];

export function checkShell(cmd) {
  for (const [re, why] of FORBIDDEN_SHELL) if (re.test(cmd)) return why;
  return null;
}

// A shell command that can write or delete files.
const SHELL_WRITE =
  /(^|[^<>&0-9])>>?|\b(rm|mv|cp|tee|truncate|touch|ln|install|dd|unlink)\b|\bsed\s+(-[a-zA-Z]*i|--in-place)|\bperl\s+-[a-zA-Z]*i|\bgit\s+(rm|mv|checkout|restore|apply|stash)\b|\bwriteFile|\bopen\([^)]*["'][wa]/;

/**
 * Blocks shell commands that write to owner documents (always) or to gate
 * files. A heuristic: it looks for a write verb and
 * a protected path in the same command.
 * @param {string} cmd
 * @param {{ ownerDocs: boolean, gateFiles: boolean }} block
 */
export function checkShellWrite(cmd, block) {
  if (!SHELL_WRITE.test(cmd)) return null;
  const tokens = cmd.split(/[\s"'`;|&()<>=,]+/).filter(Boolean);
  for (const t of tokens) {
    if (block.ownerDocs && isOwnerDoc(t))
      return `${t} is an owner document; only the owner or the orchestrator edits it`;
    if (block.gateFiles && isProtected(t))
      return `${t} is a protected gate file`;
  }
  return null;
}

/**
 * Reads the hook input. Throws on input that is not JSON, so a guard never
 * allows a tool call it could not read (ADR-0024).
 */
export async function readStdin() {
  let s = "";
  for await (const c of process.stdin) s += c;
  try {
    return JSON.parse(s || "{}");
  } catch (error) {
    throw new Error(
      `hook input is not JSON (${error.message}); got: ${s.slice(0, 200)}`,
      { cause: error },
    );
  }
}
