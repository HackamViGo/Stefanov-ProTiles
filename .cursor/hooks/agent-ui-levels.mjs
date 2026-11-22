#!/usr/bin/env node
/**
 * postToolUse (Write/StrReplace/...): ADVISORY UI level check for
 * src/ui/components/{atoms,molecules,organisms,templates}/**.tsx.
 *
 * - Never blocks: always exits 0; hook errors are swallowed.
 * - Uses content heuristics (size, tags, state, imports), not only the folder name.
 * - Each (file, set of findings) is reported once per chat (own state file, so it
 *   cannot race with agent-session.mjs used by the other hooks).
 *
 * Manual use (prints a report, exit 0):
 *   node .cursor/hooks/agent-ui-levels.mjs --changed   files changed in git
 *   node .cursor/hooks/agent-ui-levels.mjs --all       every UI component
 *   node .cursor/hooks/agent-ui-levels.mjs <path...>   given files
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { extractEditPath, readStdinJson, toRepoPath } from "./agent-lib.mjs";
import { conversationId } from "./agent-session.mjs";

const UI_RE =
  /^src\/ui\/components\/(atoms|molecules|organisms|templates)\/.+\.tsx$/;
const SKIP_RE = /\.(test|spec|stories)\.tsx$/;
/** ADR-0001 lets calculator molecules reach 200 lines, so the molecule size hint uses that cap there. */
const CALCULATOR_RE = /\/calculator\//i;
const CALCULATOR_MOLECULE_LINES = 200;
const SEEN_FILE = ".cursor/hook-state/ui-levels-seen.json";
const MAX_CONVERSATIONS = 8;
const MAX_KEYS = 200;

const TS_PRIMITIVES = new Set([
  "string",
  "number",
  "boolean",
  "unknown",
  "never",
  "void",
  "any",
  "object",
  "undefined",
  "null",
  "symbol",
  "bigint",
]);
const INTERACTIVE = ["button", "a", "input", "select", "textarea"];
const LANDMARKS = ["section", "main"];

/** Typical limits per level (advisory, not enforced). */
const LIMITS = {
  atom: { lines: 60, props: 5, tags: 3 },
  molecule: { lines: 100, atoms: 4 },
  organism: { lines: 160 },
  template: { lines: 80 },
};

/** @param {string} repoPath */
export function isUiComponent(repoPath) {
  return UI_RE.test(repoPath) && !SKIP_RE.test(repoPath);
}

/** @param {string} repoPath @returns {"atom"|"molecule"|"organism"|"template"} */
function levelOf(repoPath) {
  const folder = UI_RE.exec(repoPath)?.[1] ?? "";
  return /** @type {any} */ (folder.slice(0, -1));
}

/** @param {string} src */
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

/** Depth-1 member count of the first `...Props` interface/type object. */
function countProps(code) {
  const start = /(?:interface|type)\s+\w*Props\w*[^{]*\{/.exec(code);
  if (!start) return 0;
  let depth = 1;
  let flat = "";
  for (let i = start.index + start[0].length; i < code.length; i += 1) {
    const ch = code[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) break;
    } else if (depth === 1) flat += ch;
  }
  return (
    flat.match(/(?:^|[;,\n])\s*(?:readonly\s+)?[A-Za-z_$][\w$]*\??\s*:/g) ?? []
  ).length;
}

/** @param {string} code */
function measure(code) {
  const nativeTags = new Set();
  for (const m of code.matchAll(/<([a-z][a-z0-9]*)(?=[\s/>])/g)) {
    if (!TS_PRIMITIVES.has(m[1])) nativeTags.add(m[1]);
  }
  const components = new Set();
  for (const m of code.matchAll(/<([A-Z][A-Za-z0-9]*)(?=[\s/>.])/g)) {
    if (m[1] !== "Fragment") components.add(m[1]);
  }
  const imports = { atoms: 0, molecules: 0, organisms: 0, templates: 0 };
  for (const m of code.matchAll(
    /import\s+(?!type\b)[^;]*?from\s+["']([^"']+)["']/g,
  )) {
    const hit = /(?:^|\/)(atoms|molecules|organisms|templates)\//.exec(m[1]);
    if (hit) imports[hit[1]] += 1;
  }
  const stateHooks = [
    ...new Set(
      code.match(
        /\b(useState|useReducer|useEffect|useLayoutEffect|useContext)\b/g,
      ) ?? [],
    ),
  ];
  const copy = [
    ...code.matchAll(/>\s*([^<>{}\n]*[A-Za-z\u0400-\u04FF]{3,}[^<>{}\n]*)</g),
  ]
    .map((m) => m[1].trim())
    .filter((t) => t !== "" && !/[=;()]/.test(t));
  return {
    codeLines: code.split("\n").filter((l) => l.trim() !== "").length,
    props: countProps(code),
    nativeTags: [...nativeTags],
    components: [...components],
    imports,
    stateHooks,
    copy,
  };
}

/**
 * @param {string} repoPath repo-relative file path
 * @param {string} source file text
 * @returns {{ code: string; text: string }[]}
 */
export function analyze(repoPath, source) {
  const level = levelOf(repoPath);
  const m = measure(stripComments(source));
  /** @type {{ code: string; text: string }[]} */
  const out = [];
  const add = (code, text) => out.push({ code, text });
  const landmark = m.nativeTags.filter((t) => LANDMARKS.includes(t));
  const raw = m.nativeTags.filter((t) => INTERACTIVE.includes(t));

  if (level === "atom") {
    const L = LIMITS.atom;
    if (m.stateHooks.length > 0)
      add(
        "atom-state",
        `uses ${m.stateHooks.join(", ")}. Atoms are normally presentational: is this really a molecule?`,
      );
    if (
      !m.nativeTags.includes("svg") &&
      (m.nativeTags.length > L.tags ||
        m.codeLines > L.lines ||
        m.props > L.props)
    )
      add(
        "atom-size",
        `${String(m.nativeTags.length)} tags, ${String(m.codeLines)} lines, ${String(m.props)} props (typical atom: max ${String(L.tags)} tags, ${String(L.lines)} lines, ${String(L.props)} props). Looks like a molecule.`,
      );
  }
  if (level === "molecule") {
    if (landmark.length > 0)
      add(
        "molecule-landmark",
        `renders <${landmark[0]}>. A page section is an organism.`,
      );
    const moleculeLines = CALCULATOR_RE.test(repoPath)
      ? CALCULATOR_MOLECULE_LINES
      : LIMITS.molecule.lines;
    if (m.imports.atoms > LIMITS.molecule.atoms || m.codeLines > moleculeLines)
      add(
        "molecule-size",
        `${String(m.imports.atoms)} atoms imported, ${String(m.codeLines)} lines (typical molecule: max ${String(LIMITS.molecule.atoms)} atoms, ${String(moleculeLines)} lines). Looks like an organism.`,
      );
  }
  if (level === "organism") {
    if (m.codeLines > LIMITS.organism.lines)
      add(
        "organism-size",
        `${String(m.codeLines)} lines (limit ~${String(LIMITS.organism.lines)}). Split into molecules or move logic to a hook.`,
      );
    if (landmark.length === 0 && m.imports.molecules === 0)
      add(
        "organism-shape",
        "no <section> and no molecule imported. Check whether this is really an organism.",
      );
  }
  if (level === "template") {
    if (m.stateHooks.length > 0)
      add(
        "template-state",
        `uses ${m.stateHooks.join(", ")}. Templates have no state or effects.`,
      );
    if (m.copy.length > 0)
      add(
        "template-copy",
        `hard-coded text ("${m.copy[0].slice(0, 40)}"). Copy belongs in content/ and arrives through props.`,
      );
    if (m.codeLines > LIMITS.template.lines)
      add(
        "template-size",
        `${String(m.codeLines)} lines (limit ~${String(LIMITS.template.lines)}).`,
      );
  }
  if (level !== "atom" && raw.length > 0)
    add(
      "raw-interactive",
      `uses raw <${raw.join(">, <")}>. Reuse the matching atom, or create one in atoms/ first.`,
    );
  return out;
}

/** @param {string} repoPath @param {{ code: string; text: string }[]} findings */
function formatFindings(repoPath, findings) {
  const level = levelOf(repoPath);
  return [
    `UI level check (advisory, nothing failed) for \`${repoPath}\` (folder: ${level}):`,
    ...findings.map((f) => `- ${f.text}`),
    "If a finding is right: simplify the component or move it to the correct level and fix imports. If you believe it is a false positive, say so in your final answer. Do not edit lint config, thresholds, tests or hooks to silence it.",
  ].join("\n");
}

/* ------------------------------------------------------------ hook mode */

function readSeen(root) {
  try {
    const parsed = JSON.parse(
      fs.readFileSync(path.join(root, SEEN_FILE), "utf8"),
    );
    if (parsed && typeof parsed.conversations === "object") return parsed;
  } catch {
    /* fresh state */
  }
  return { conversations: {} };
}

function writeSeen(root, all) {
  const ids = Object.keys(all.conversations)
    .sort((a, b) =>
      String(all.conversations[b].at ?? "").localeCompare(
        String(all.conversations[a].at ?? ""),
      ),
    )
    .slice(0, MAX_CONVERSATIONS);
  /** @type {Record<string, unknown>} */
  const kept = {};
  for (const id of ids) kept[id] = all.conversations[id];
  const file = path.join(root, SEEN_FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.ui-levels.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ conversations: kept }), "utf8");
  fs.renameSync(tmp, file);
}

function runHook() {
  /** @type {{ additional_context?: string }} */
  const response = {};
  try {
    const input = readStdinJson();
    const root = process.cwd();
    const repoPath = toRepoPath(root, extractEditPath(input));
    if (
      repoPath &&
      isUiComponent(repoPath) &&
      fs.existsSync(path.join(root, repoPath))
    ) {
      const findings = analyze(
        repoPath,
        fs.readFileSync(path.join(root, repoPath), "utf8"),
      );
      if (findings.length > 0) {
        const key = `${repoPath}:${findings.map((f) => f.code).join(",")}`;
        const id = conversationId(input);
        const all = readSeen(root);
        const entry = all.conversations[id] ?? { keys: [] };
        if (!entry.keys.includes(key)) {
          entry.keys = [...entry.keys, key].slice(-MAX_KEYS);
          entry.at = new Date().toISOString();
          all.conversations[id] = entry;
          writeSeen(root, all);
          response.additional_context = formatFindings(repoPath, findings);
        }
      }
    }
  } catch {
    /* never block on hook errors */
  }
  process.stdout.write(JSON.stringify(response));
  process.exit(0);
}

/* ------------------------------------------------------------- CLI mode */

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function changedFiles(root) {
  const result = spawnSync(
    "git",
    ["status", "--porcelain=v1", "-uall", "--", "src/ui/components"],
    { cwd: root, encoding: "utf8" },
  );
  return (result.stdout ?? "")
    .split("\n")
    .filter(
      (line) =>
        line.length > 3 && !line.startsWith(" D") && !line.startsWith("D "),
    )
    .map((line) => line.slice(3).split(" -> ").pop().trim());
}

function runCli(args) {
  const root = process.cwd();
  let files;
  if (args.includes("--all")) {
    const base = path.join(root, "src/ui/components");
    files = fs.existsSync(base)
      ? walk(base).map((f) => toRepoPath(root, f))
      : [];
  } else if (args.includes("--changed")) {
    files = changedFiles(root);
  } else {
    files = args
      .filter((a) => !a.startsWith("--"))
      .map((a) => toRepoPath(root, a));
  }
  files = files.filter(
    (f) => f && isUiComponent(f) && fs.existsSync(path.join(root, f)),
  );
  let flagged = 0;
  for (const repoPath of files.sort()) {
    const findings = analyze(
      repoPath,
      fs.readFileSync(path.join(root, repoPath), "utf8"),
    );
    if (findings.length === 0) continue;
    flagged += 1;
    process.stdout.write(`${repoPath}\n`);
    for (const f of findings) process.stdout.write(`  - ${f.text}\n`);
  }
  process.stdout.write(
    `ui-levels: ${String(files.length)} files checked, ${String(flagged)} with findings (advisory)\n`,
  );
}

if (process.argv.length > 2) runCli(process.argv.slice(2));
else runHook();
