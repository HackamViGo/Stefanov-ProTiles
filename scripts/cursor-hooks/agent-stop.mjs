#!/usr/bin/env node
/**
 * Tracked stop-hook fail-closed contract (strict guardrails §09).
 * Full agent-stop suite may still live under gitignored `.cursor/hooks/`;
 * this file is the registered source that must exit non-zero on errors.
 */

import { readFileSync } from "node:fs";

function readStdinJson() {
  const raw = readFileSync(0, "utf8");
  return JSON.parse(raw);
}

try {
  readStdinJson();
  process.stdout.write("{}\n");
  process.exit(0);
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  process.stderr.write(`agent-stop: ${detail}\n`);
  process.exit(1);
}
