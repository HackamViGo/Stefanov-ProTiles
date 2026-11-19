#!/usr/bin/env node
/**
 * sessionStart: short working rules + active tasks. File overlap between active
 * tasks is only a warning here; nothing is blocked.
 */

import { listActiveTasks, readStdinJson, WORKING_RULES } from "./agent-lib.mjs";
import { conversationId, updateSession } from "./agent-session.mjs";

const MAX_LISTED = 5;

/**
 * @param {{ stem: string; files: string[] }[]} tasks
 * @returns {string[]} paths listed by more than one active task
 */
function overlappingPaths(tasks) {
  const owners = new Map();
  for (const task of tasks) {
    for (const file of task.files) {
      owners.set(file, [...(owners.get(file) ?? []), task.stem]);
    }
  }
  return [...owners]
    .filter(([, stems]) => new Set(stems).size > 1)
    .map(([file, stems]) => `${file} (${[...new Set(stems)].join(", ")})`);
}

const lines = [...WORKING_RULES];

try {
  // Tell the first-tool-call fallback (agent-readme-inject) that the rules were delivered.
  updateSession(process.cwd(), conversationId(readStdinJson()), (session) => {
    if (!session.sent.includes("rules")) session.sent.push("rules");
  });
} catch {
  /* state is optional here */
}

const tasks = listActiveTasks(process.cwd());
if (tasks.length > 0) {
  lines.push("", `Active tasks (${String(tasks.length)}):`);
  for (const task of tasks.slice(0, MAX_LISTED)) {
    const goal =
      task.goal.length > 90 ? `${task.goal.slice(0, 90)}…` : task.goal;
    lines.push(
      `- ${task.stem} [${task.status || "no status"}] ${goal}`.trimEnd(),
    );
  }
  if (tasks.length > MAX_LISTED) {
    lines.push(`- … and ${String(tasks.length - MAX_LISTED)} more`);
  }
  const overlaps = overlappingPaths(tasks);
  if (overlaps.length > 0) {
    lines.push(
      `Warning: these paths are listed by more than one active task, coordinate before editing: ${overlaps.slice(0, 10).join("; ")}.`,
    );
  }
}

process.stdout.write(JSON.stringify({ additional_context: lines.join("\n") }));
