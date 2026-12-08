/**
 * @file Stops local Next.js / pnpm dev processes for this repository by PID.
 */

import { execFileSync } from "node:child_process";
import process from "node:process";

const root = process.cwd().replace(/\\/g, "/");

/**
 * @param {string} args
 * @returns {boolean}
 */
function isRepoDevProcess(args) {
  if (!args.includes(root)) return false;
  return (
    /\bnext(?:[/\\]dist[/\\]bin[/\\]next)?\s+dev\b/.test(args) ||
    /\bpnpm(?:-native)?\s+run\s+dev\b/.test(args) ||
    /\bnext-server\b/.test(args) ||
    args.includes(`${root}/.next/dev/`)
  );
}

/**
 * @returns {number[]}
 */
function listCandidatePids() {
  let raw;
  try {
    raw = execFileSync("ps", ["-eo", "pid=,args="], {
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
    });
  } catch {
    return [];
  }

  const pids = new Set();
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;
    const space = trimmed.search(/\s/);
    if (space < 0) continue;
    const pid = Number(trimmed.slice(0, space));
    const args = trimmed.slice(space + 1);
    if (!Number.isInteger(pid) || pid <= 0) continue;
    if (pid === process.pid) continue;
    if (isRepoDevProcess(args)) pids.add(pid);
  }
  return [...pids].sort((a, b) => a - b);
}

/**
 * @param {number} pid
 * @param {NodeJS.Signals} signal
 * @returns {boolean}
 */
function signalPid(pid, signal) {
  try {
    process.kill(pid, signal);
    return true;
  } catch (err) {
    const code =
      err !== null && typeof err === "object" && "code" in err
        ? String(err.code)
        : undefined;
    if (code === "ESRCH") return false;
    throw err;
  }
}

function main() {
  const first = listCandidatePids();
  if (first.length === 0) {
    process.stdout.write("stop-dev: no local Next/pnpm dev processes\n");
    process.exit(0);
  }

  process.stdout.write(`stop-dev: sending SIGTERM to ${first.join(", ")}\n`);
  for (const pid of first) signalPid(pid, "SIGTERM");

  const deadline = Date.now() + 4000;
  while (Date.now() < deadline) {
    if (listCandidatePids().length === 0) break;
    execFileSync("sleep", ["0.2"]);
  }

  const leftover = listCandidatePids();
  if (leftover.length > 0) {
    process.stdout.write(
      `stop-dev: sending SIGKILL to ${leftover.join(", ")}\n`,
    );
    for (const pid of leftover) signalPid(pid, "SIGKILL");
  }

  const still = listCandidatePids();
  if (still.length > 0) {
    process.stderr.write(
      `stop-dev: still running after SIGKILL: ${still.join(", ")}\n`,
    );
    process.exit(1);
  }

  process.stdout.write("stop-dev: done\n");
  process.exit(0);
}

main();
