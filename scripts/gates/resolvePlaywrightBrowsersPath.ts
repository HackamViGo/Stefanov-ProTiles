/**
 * @file remap Cursor sandbox PLAYWRIGHT_BROWSERS_PATH to the home cache when safe.
 */

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const SANDBOX_PREFIX = "/tmp/cursor-sandbox-cache";

/** Browser names from playwright-core `browsers.json` required for e2e. */
const E2E_BROWSER_NAMES = new Set(["chromium", "chromium-headless-shell"]);

/** One browser entry as shipped in playwright-core `browsers.json`. */
export type PlaywrightBrowsersJsonEntry = {
  /** Browser id (e.g. `chromium`, `chromium-headless-shell`). */
  name?: string;
  /** Cache revision string used in the on-disk directory name. */
  revision?: string;
};

/** Inputs for the pure browsers-path resolver (no I/O). */
export type ResolvePlaywrightBrowsersPathInput = {
  /** Current `PLAYWRIGHT_BROWSERS_PATH` (may be unset or empty). */
  browsersPath: string | undefined;
  /** Absolute `$HOME/.cache/ms-playwright`. */
  homeCacheDir: string;
  /**
   * Whether every required e2e browser directory for the installed Playwright
   * revision exists under `homeCacheDir`.
   */
  hasAllRequiredBrowserDirs: boolean;
};

/**
 * Returns the browsers path Playwright should use.
 *
 * When `browsersPath` is under `/tmp/cursor-sandbox-cache` and the home cache
 * already has every required e2e browser directory, returns `homeCacheDir`.
 * Otherwise returns `browsersPath` unchanged (including unset/empty/foreign).
 *
 * @param input - Path, home cache, and required-dir presence flag.
 * @returns Resolved path (or undefined/empty when input was unset/empty).
 */
export function resolvePlaywrightBrowsersPath(
  input: ResolvePlaywrightBrowsersPathInput,
): string | undefined {
  const { browsersPath, homeCacheDir, hasAllRequiredBrowserDirs } = input;
  if (browsersPath === undefined || browsersPath === "") {
    return browsersPath;
  }
  const underSandbox =
    browsersPath === SANDBOX_PREFIX ||
    browsersPath.startsWith(`${SANDBOX_PREFIX}/`);
  if (!underSandbox) {
    return browsersPath;
  }
  if (!hasAllRequiredBrowserDirs) {
    return browsersPath;
  }
  return homeCacheDir;
}

/**
 * Maps a `browsers.json` name to the on-disk cache directory stem.
 * Example: `chromium-headless-shell` → `chromium_headless_shell`.
 *
 * @param browserName - Name field from `browsers.json`.
 * @returns Directory stem used under the Playwright cache.
 */
export function playwrightCacheDirStem(browserName: string): string {
  return browserName.replace(/-/g, "_");
}

/**
 * Cache directory names required for e2e for the given `browsers.json` entries.
 * Includes `chromium-<rev>` and, when listed, `chromium_headless_shell-<rev>`.
 *
 * @param browsers - `browsers` array from playwright-core `browsers.json`.
 * @returns Directory names relative to the Playwright browsers cache root.
 */
export function e2eBrowserCacheDirNames(
  browsers: readonly PlaywrightBrowsersJsonEntry[],
): string[] {
  const dirs: string[] = [];
  for (const browser of browsers) {
    if (
      typeof browser.name !== "string" ||
      !E2E_BROWSER_NAMES.has(browser.name)
    ) {
      continue;
    }
    if (typeof browser.revision !== "string" || browser.revision.length === 0) {
      continue;
    }
    dirs.push(`${playwrightCacheDirStem(browser.name)}-${browser.revision}`);
  }
  return dirs;
}

/**
 * Whether every required cache directory exists under `homeCacheDir`.
 *
 * @param homeCacheDir - Absolute home Playwright cache dir.
 * @param dirNames - Directory names from {@link e2eBrowserCacheDirNames}.
 * @param exists - Exists check (injectable for tests).
 * @returns True when `dirNames` is non-empty and every dir exists.
 */
export function homeCacheHasAllRequiredBrowserDirs(
  homeCacheDir: string,
  dirNames: readonly string[],
  exists: (path: string) => boolean = existsSync,
): boolean {
  if (dirNames.length === 0) {
    return false;
  }
  return dirNames.every((name) => exists(join(homeCacheDir, name)));
}

/**
 * Reads playwright-core `browsers.json` via `@playwright/test` resolution.
 *
 * @returns Parsed `browsers` array, or undefined when unavailable.
 */
export function readInstalledPlaywrightBrowsers():
  PlaywrightBrowsersJsonEntry[] | undefined {
  try {
    const fromRepo = createRequire(join(process.cwd(), "package.json"));
    const playwrightTestEntry = fromRepo.resolve("@playwright/test");
    const fromPlaywright = createRequire(playwrightTestEntry);
    const corePackageJson = fromPlaywright.resolve(
      "playwright-core/package.json",
    );
    const browsersJsonPath = join(dirname(corePackageJson), "browsers.json");
    const raw = JSON.parse(readFileSync(browsersJsonPath, "utf8")) as {
      browsers?: PlaywrightBrowsersJsonEntry[];
    };
    return Array.isArray(raw.browsers) ? raw.browsers : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Mutates `process.env.PLAYWRIGHT_BROWSERS_PATH` when a sandbox override should
 * reuse the home cache. No-op for unset, empty, foreign, or incomplete cache.
 */
export function applyPlaywrightBrowsersPathOverride(): void {
  const current = process.env["PLAYWRIGHT_BROWSERS_PATH"];
  const homeCacheDir = join(homedir(), ".cache", "ms-playwright");
  const browsers = readInstalledPlaywrightBrowsers();
  const requiredDirs =
    browsers === undefined ? [] : e2eBrowserCacheDirNames(browsers);
  const hasAllRequiredBrowserDirs = homeCacheHasAllRequiredBrowserDirs(
    homeCacheDir,
    requiredDirs,
  );
  const resolved = resolvePlaywrightBrowsersPath({
    browsersPath: current,
    homeCacheDir,
    hasAllRequiredBrowserDirs,
  });
  if (resolved === undefined) {
    delete process.env["PLAYWRIGHT_BROWSERS_PATH"];
    return;
  }
  process.env["PLAYWRIGHT_BROWSERS_PATH"] = resolved;
}
