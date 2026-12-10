/**
 * @file CLI entry helper for kept check scripts (not a gate itself).
 */

import { fileURLToPath } from "node:url";

/**
 * Runs `main` when this module is the Node entry point.
 *
 * @param metaUrl - `import.meta.url` of the caller.
 * @param main - CLI body.
 */
export function invokeIfCli(metaUrl: string, main: () => void): void {
  if (process.argv[1] === fileURLToPath(metaUrl)) {
    main();
  }
}

/**
 * Runs a check and maps thrown errors to exit code 1.
 *
 * @param okMessage - Printed to stderr on success.
 * @param fn - Check body.
 */
export function runCheckMain(okMessage: string, fn: () => void): void {
  try {
    fn();
    process.stderr.write(okMessage);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exit(1);
  }
}
