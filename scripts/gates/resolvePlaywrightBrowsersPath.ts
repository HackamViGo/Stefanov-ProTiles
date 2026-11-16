/**
 * @file remap Cursor sandbox PLAYWRIGHT_BROWSERS_PATH to the home cache when safe.
 */

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const SANDBOX_PREFIX = "/tmp/cursor-sandbox-cache";

/** Inputs for the pure browsers-path resolver (no I/O). */
export type ResolvePlaywrightBrowsersPathInput = {
  /** Current `PLAYWRIGHT_BROWSERS_PATH` (may be unset or empty). */
  browsersPath: string | undefined;
  /** Absolute `$HOME/.cache/ms-playwright`. */
  homeCacheDir: string;
  /** Whether `chromium-<revision>` for installed Playwright exists under home. */
  hasChromiumForRevision: boolean;
};

/**
 * Returns the browsers path Playwright should use.
 *
 * When `browsersPath` is under `/tmp/cursor-sandbox-cache` and the home cache
 * already has the matching chromium revision, returns `homeCacheDir`.
 * Otherwise returns `browsersPath` unchanged (including unset/empty/foreign).
 *
 * @param input - Path, home cache, and revision presence flag.
 * @returns Resolved path (or undefined/empty when input was unset/empty).
 */
export function resolvePlaywrightBrowsersPath(
  input: ResolvePlaywrightBrowsersPathInput,
): string | undefined {
  const { browsersPath, homeCacheDir, hasChromiumForRevision } = input;
  if (browsersPath === undefined || browsersPath === "") {
    return browsersPath;
  }
  const underSandbox =
    browsersPath === SANDBOX_PREFIX ||
    browsersPath.startsWith(`${SANDBOX_PREFIX}/`);
  if (!underSandbox) {
    return browsersPath;
  }
  if (!hasChromiumForRevision) {
    return browsersPath;
  }
  return homeCacheDir;
}

/**
 * Reads the chromium directory revision from installed `playwright-core`.
 *
 * Resolves via `@playwright/test` → `playwright-core/package.json` (pnpm does
 * not expose `browsers.json` as a package export).
 *
 * @returns Revision string (e.g. `1255`), or undefined when unavailable.
 */
export function readInstalledChromiumRevision(): string | undefined {
  try {
    const fromRepo = createRequire(join(process.cwd(), "package.json"));
    const playwrightTestEntry = fromRepo.resolve("@playwright/test");
    const fromPlaywright = createRequire(playwrightTestEntry);
    const corePackageJson = fromPlaywright.resolve(
      "playwright-core/package.json",
    );
    const browsersJsonPath = join(dirname(corePackageJson), "browsers.json");
    const raw = JSON.parse(readFileSync(browsersJsonPath, "utf8")) as {
      browsers?: Array<{ name?: string; revision?: string }>;
    };
    const chromium = raw.browsers?.find((b) => b.name === "chromium");
    return typeof chromium?.revision === "string"
      ? chromium.revision
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whether `$HOME/.cache/ms-playwright/chromium-<revision>` exists.
 *
 * @param homeCacheDir - Absolute home Playwright cache dir.
 * @param revision - Chromium revision from installed Playwright.
 * @returns True when that directory is present.
 */
export function homeCacheHasChromiumRevision(
  homeCacheDir: string,
  revision: string,
): boolean {
  return existsSync(join(homeCacheDir, `chromium-${revision}`));
}

/**
 * Mutates `process.env.PLAYWRIGHT_BROWSERS_PATH` when a sandbox override should
 * reuse the home cache. No-op for unset, empty, foreign, or missing cache.
 */
export function applyPlaywrightBrowsersPathOverride(): void {
  const current = process.env["PLAYWRIGHT_BROWSERS_PATH"];
  const homeCacheDir = join(homedir(), ".cache", "ms-playwright");
  const revision = readInstalledChromiumRevision();
  const hasChromiumForRevision =
    revision !== undefined &&
    homeCacheHasChromiumRevision(homeCacheDir, revision);
  const resolved = resolvePlaywrightBrowsersPath({
    browsersPath: current,
    homeCacheDir,
    hasChromiumForRevision,
  });
  if (resolved === undefined) {
    delete process.env["PLAYWRIGHT_BROWSERS_PATH"];
    return;
  }
  process.env["PLAYWRIGHT_BROWSERS_PATH"] = resolved;
}
