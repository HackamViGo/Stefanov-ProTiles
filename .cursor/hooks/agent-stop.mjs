#!/usr/bin/env node
/**
 * Stop hook: always run path-scoped gate tier 1, then decide followup.
 * Never runs full tier-2 `pnpm run check` / build / e2e (those stay on pre-push).
 * Fail-closed on invalid stdin only (strict guardrails §09).
 *
 * Interpretation (owner): one followup per failing streak — always run tier-1;
 * success clears followupSent; further fails in the same streak stay silent.
 */

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { listActiveTasks } from "./agent-lib.mjs";
import { readSession, updateSession } from "./agent-session.mjs";
import { decideStopFollowup } from "./agent-stop-decision.mjs";

const SESSION_FILE = ".agent/.session.json";
/** Under `.agent/` which is already gitignored. */
const IDEMPOTENCY_FILE = ".agent/.stop-idempotency.json";

/**
 * @returns {Record<string, unknown>}
 */
function readStdinJson() {
  const raw = readFileSync(0, "utf8");
  return JSON.parse(raw);
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * @param {string} projectRoot
 * @returns {string}
 */
function gitTree(projectRoot) {
  const result = spawnSync("git", ["rev-parse", "HEAD^{tree}"], {
    cwd: projectRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    return "";
  }
  return (result.stdout ?? "").trim();
}

/**
 * @param {string} projectRoot
 * @returns {string}
 */
function gitStatusShort(projectRoot) {
  const result = spawnSync("git", ["status", "--short", "-uall"], {
    cwd: projectRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    return "";
  }
  return result.stdout ?? "";
}

/**
 * @param {string} tree
 * @param {string} statusShort
 * @returns {string}
 */
function fingerprint(tree, statusShort) {
  return createHash("sha256")
    .update(tree)
    .update("\n")
    .update(statusShort)
    .digest("hex");
}

/**
 * @param {string} projectRoot
 * @returns {Record<string, unknown>}
 */
function readIdempotency(projectRoot) {
  const file = join(projectRoot, IDEMPOTENCY_FILE);
  if (!existsSync(file)) {
    return {};
  }
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Best-effort state write. Failures must not fail the stop hook.
 *
 * @param {string} projectRoot
 * @param {Record<string, unknown>} state
 * @returns {boolean}
 */
function writeIdempotency(projectRoot, state) {
  const file = join(projectRoot, IDEMPOTENCY_FILE);
  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify(state, null, 2)}\n`, "utf8");
    return true;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    process.stderr.write(`agent-stop: state write skipped: ${detail}\n`);
    return false;
  }
}

/**
 * @param {string} projectRoot
 * @param {string} conversationId
 * @returns {string[]}
 */
function editedPathsFromSession(projectRoot, conversationId) {
  const file = join(projectRoot, SESSION_FILE);
  if (!existsSync(file) || conversationId === "") {
    return [];
  }
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    if (!isRecord(parsed)) {
      return [];
    }
    const conversations = parsed.conversations;
    const chat = isRecord(conversations)
      ? conversations[conversationId]
      : undefined;
    if (!isRecord(chat)) {
      return [];
    }
    const edited = chat.edited;
    const touched = chat.touched;
    /** @type {string[]} */
    const paths = [];
    if (Array.isArray(edited)) {
      for (const p of edited) {
        if (typeof p === "string" && p.length > 0) {
          paths.push(p);
        }
      }
    }
    if (Array.isArray(touched)) {
      for (const p of touched) {
        if (typeof p === "string" && p.length > 0) {
          paths.push(p);
        }
      }
    }
    return [...new Set(paths)].filter((p) => existsSync(join(projectRoot, p)));
  } catch {
    return [];
  }
}

/**
 * @param {string} statusShort
 * @returns {string[]}
 */
function pathsFromStatus(statusShort) {
  /** @type {string[]} */
  const paths = [];
  for (const line of statusShort.split("\n")) {
    if (line.length < 4) {
      continue;
    }
    const entry = line.slice(3).trim();
    if (entry === "") {
      continue;
    }
    const arrow = " -> ";
    const pathPart = entry.includes(arrow)
      ? entry.slice(entry.lastIndexOf(arrow) + arrow.length)
      : entry;
    if (
      pathPart.startsWith(".agent/") ||
      pathPart.startsWith(".agents/") ||
      pathPart.startsWith(".tmp/") ||
      pathPart.startsWith(".cursor/")
    ) {
      continue;
    }
    paths.push(pathPart);
  }
  return [...new Set(paths)];
}

/**
 * @param {string} projectRoot
 * @param {string[]} files
 * @returns {{ ok: boolean, output: string }}
 */
function runTier1OnFiles(projectRoot, files) {
  if (files.length === 0) {
    return { ok: true, output: "" };
  }
  const args = [
    "exec",
    "tsx",
    "scripts/gates/run.ts",
    "--tier=1",
    `--files=${files.join(",")}`,
  ];
  const result = spawnSync("pnpm", args, {
    cwd: projectRoot,
    encoding: "utf8",
    env: process.env,
  });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  return { ok: (result.status ?? 1) === 0, output };
}

/**
 * @param {string} output
 * @returns {string}
 */
function tailOutput(output) {
  const max = 1200;
  if (output.length <= max) {
    return output;
  }
  return output.slice(output.length - max);
}

try {
  const payload = readStdinJson();
  const projectRoot = process.cwd();
  const conversationId =
    typeof payload.conversation_id === "string"
      ? payload.conversation_id
      : typeof payload.conversationId === "string"
        ? payload.conversationId
        : "";

  const tree = gitTree(projectRoot);
  const statusShort = gitStatusShort(projectRoot);
  const fp = fingerprint(tree, statusShort);
  const idem = readIdempotency(projectRoot);
  const taskKey = conversationId === "" ? "_default" : conversationId;
  const prior = isRecord(idem[taskKey]) ? idem[taskKey] : null;

  let files = editedPathsFromSession(projectRoot, conversationId);
  if (files.length === 0) {
    files = pathsFromStatus(statusShort).filter((p) =>
      existsSync(join(projectRoot, p)),
    );
  }

  // Always run tier-1 before followup decisions (reset on success must be reachable).
  const { ok, output } = runTier1OnFiles(projectRoot, files);
  const decision = decideStopFollowup({
    ok,
    fingerprint: fp,
    prior: prior
      ? {
          followupSent: prior.followupSent === true,
          failedFingerprint:
            typeof prior.failedFingerprint === "string"
              ? prior.failedFingerprint
              : null,
        }
      : null,
  });

  writeIdempotency(projectRoot, {
    ...idem,
    [taskKey]: {
      followupSent: decision.followupSent,
      failedFingerprint: decision.failedFingerprint,
      updatedAt: new Date().toISOString(),
    },
  });

  if (decision.kind === "followup") {
    const message = [
      "Stop hook ran gate tier 1 on your changed files (not full `pnpm run check` / build / e2e).",
      "Fix the reported checks. Full check stays on pre-push.",
      files.length > 0
        ? `Files: ${files
            .slice(0, 12)
            .map((p) => `\`${p}\``)
            .join(
              ", ",
            )}${files.length > 12 ? ` (+${String(files.length - 12)} more)` : ""}`
        : "No file list available.",
      output.trim() === "" ? "" : `Output tail:\n${tailOutput(output)}`,
    ]
      .filter((line) => line.length > 0)
      .join("\n");

    process.stdout.write(
      `${JSON.stringify({
        followup_message: message,
      })}\n`,
    );
    process.exit(0);
  }

  if (ok && conversationId !== "") {
    const session = readSession(projectRoot, conversationId);
    if (!session.sent.includes("archive")) {
      const terminal = new Set(["completed", "failed", "closed"]);
      const sessionPaths = editedPathsFromSession(projectRoot, conversationId);
      const hit = listActiveTasks(projectRoot).find(
        (task) =>
          terminal.has(task.status) &&
          task.files.some((f) => sessionPaths.includes(f)),
      );
      if (hit) {
        updateSession(projectRoot, conversationId, (s) => {
          if (!s.sent.includes("archive")) {
            s.sent.push("archive");
          }
        });
        const message = [
          `Task \`${hit.stem}\` is ${hit.status} but still in \`.agent/tasks/active/\`.`,
          "Before archiving: record learnings in knowledge-memory and add or update Incident/Trap lines in READMEs for files you changed (`kb:<id>`).",
          `Then run \`pnpm run agent:archive -- ${hit.stem}\`.`,
        ].join("\n");
        process.stdout.write(
          `${JSON.stringify({
            followup_message: message,
          })}\n`,
        );
        process.exit(0);
      }
    }
  }

  process.stdout.write("{}\n");
  process.exit(0);
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  process.stderr.write(`agent-stop: ${detail}\n`);
  process.exit(1);
}
