#!/usr/bin/env node
/* preToolUse — block edits to safeguard files (owner start/stop). */

import fs from "node:fs";
import path from "node:path";
import { matchSafeguardPath } from "./agent-safeguard-paths.mjs";

function readStdinJson() {
  const raw = fs.readFileSync(0, "utf8");
  if (raw.trim() === "") return {};
  return JSON.parse(raw);
}

function normalizeRepoPath(projectRoot, filePath) {
  if (!filePath) return "";
  const resolved = path.isAbsolute(filePath)
    ? filePath
    : path.join(projectRoot, filePath);
  const rel = path.relative(projectRoot, resolved).replace(/\\/g, "/");
  if (rel.startsWith("..")) return "";
  return rel;
}

function extractEditPath(hookInput) {
  if (typeof hookInput !== "object" || hookInput === null) return "";
  const args =
    hookInput.tool_input ??
    hookInput.toolInput ??
    hookInput.arguments ??
    hookInput.input ??
    {};
  if (typeof args !== "object" || args === null) return "";
  const candidate =
    args.path ??
    args.file_path ??
    args.filePath ??
    args.target ??
    args.file ??
    args.notebook_path;
  return typeof candidate === "string" ? candidate : "";
}

function deny(label, repoPath) {
  const agentMessage = [
    "СПРИ ВЕДНАГА — НЕ ПИПАЙ ЗАЩИТИ.",
    `Забранено е четенето и промяната на ${label}: ${repoPath}.`,
    "Gate failure = поправи ПРОДУКТОВИЯ код или тестове, НЕ eslint/knip/allowlist/husky/workflows.",
    "Спрени всички команди и чакай owner как да продължиш.",
  ].join(" ");
  process.stdout.write(
    JSON.stringify({
      permission: "deny",
      agent_message: agentMessage,
      user_message: `Блокирани четене/промяна на safeguard: ${label}.`,
    }),
  );
  process.exit(2);
}

function allow() {
  process.stdout.write(JSON.stringify({ permission: "allow" }));
  process.exit(0);
}

try {
  const projectRoot = process.cwd();
  const input = readStdinJson();
  const editPath = normalizeRepoPath(projectRoot, extractEditPath(input));
  if (!editPath) {
    allow();
  }
  const label = matchSafeguardPath(editPath);
  if (label) {
    deny(label, editPath);
  }
  allow();
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  deny("safeguard hook", detail);
}
