#!/usr/bin/env node
/**
 * postToolUse (Write/StrReplace/…): record the edited path and run gate tier 0 on it.
 */

import { spawnSync } from "node:child_process";
import { extractEditPath, readStdinJson, toRepoPath } from "./agent-lib.mjs";
import {
  recordAgentEditedPath,
  shouldTrackAgentEdit,
} from "./agent-edited-files.mjs";
import { conversationId } from "./agent-session.mjs";

/** @type {{ additional_context?: string }} */
const response = {};

try {
  const input = readStdinJson();
  const projectRoot = process.cwd();
  const repoPath = toRepoPath(projectRoot, extractEditPath(input));

  if (repoPath && shouldTrackAgentEdit(repoPath)) {
    recordAgentEditedPath(projectRoot, conversationId(input), repoPath);

    const result = spawnSync(
      "pnpm",
      [
        "exec",
        "tsx",
        "scripts/gates/run.ts",
        "--tier=0",
        `--files=${repoPath}`,
      ],
      { cwd: projectRoot, encoding: "utf8", env: process.env },
    );
    const exitCode = result.status ?? 1;
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
    if (exitCode !== 0) {
      const tail = output.length > 1500 ? output.slice(-1500) : output;
      response.additional_context = [
        `Gate tier 0 failed for \`${repoPath}\` (exit ${String(exitCode)}).`,
        "Fix the named check(s) below before continuing.",
        "If Prettier failed: run `pnpm exec prettier --write` on the file (or fix formatting by hand), then continue.",
        tail,
      ].join("\n");
    }
  }
} catch {
  /* never block on hook errors */
}

process.stdout.write(JSON.stringify(response));
process.exit(0);
