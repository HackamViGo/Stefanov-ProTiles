/**
 * @file shared CLI entry helpers for check-* scripts.
 */

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Runs a check, prints errors to stderr, exits 1 on failure, else writes OK.
 *
 * @param okLabel - Success line written to stderr (include trailing newline).
 * @param run - Check body that throws on failure.
 */
export function runCheckMain(okLabel: string, run: () => void): void {
  try {
    run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write(okLabel);
}

/**
 * Invokes `main` only when this module is the process entry script.
 *
 * @param metaUrl - `import.meta.url` of the calling module.
 * @param main - CLI entry function.
 */
export function invokeIfCli(metaUrl: string, main: () => void): void {
  const entry = process.argv[1];
  if (entry === undefined) {
    return;
  }
  if (resolve(fileURLToPath(metaUrl)) === resolve(entry)) {
    main();
  }
}
