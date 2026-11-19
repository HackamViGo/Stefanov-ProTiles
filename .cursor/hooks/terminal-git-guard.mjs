#!/usr/bin/env node
/* CLI check for terminal git wrapper (--check "<full command line>"). */

import { findShipViolation } from "./ship-guard-lib.mjs";

const args = process.argv.slice(2);
const checkIndex = args.indexOf("--check");
if (checkIndex < 0) {
  process.stderr.write('usage: terminal-git-guard.mjs --check "git ..."\n');
  process.exit(2);
}
const command = args.slice(checkIndex + 1).join(" ");
const violation = findShipViolation(command);
if (violation) {
  process.stderr.write(
    `\n*** БЛОКИРАНО / SHIP GUARD ***\n${violation.userMessage}\n\n`,
  );
  process.exit(1);
}
process.exit(0);
