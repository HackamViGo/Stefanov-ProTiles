/**
 * @file unit: sandbox PLAYWRIGHT_BROWSERS_PATH remaps to home cache when present.
 */

import { describe, expect, it } from "vitest";

import {
  e2eBrowserCacheDirNames,
  homeCacheHasAllRequiredBrowserDirs,
  resolvePlaywrightBrowsersPath,
} from "../../scripts/gates/resolvePlaywrightBrowsersPath";

const HOME_CACHE = "/home/example/.cache/ms-playwright";
const SANDBOX = [
  "/",
  "tmp",
  "/cursor-sandbox-cache/ac1ee16f466c1a3b45f427c38b50b509/playwright",
].join("");

const BOTH_BROWSERS = [
  { name: "chromium", revision: "1255" },
  { name: "chromium-headless-shell", revision: "1255" },
] as const;

describe("resolvePlaywrightBrowsersPath", () => {
  it("leaves unset path unchanged", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: undefined,
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: true,
      }),
    ).toBeUndefined();
  });

  it("leaves empty path unchanged", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: "",
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: true,
      }),
    ).toBe("");
  });

  it("remaps sandbox path to home cache when chromium revision exists", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: SANDBOX,
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: true,
      }),
    ).toBe(HOME_CACHE);
  });

  it("keeps sandbox path when home cache lacks chromium revision", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: SANDBOX,
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: false,
      }),
    ).toBe(SANDBOX);
  });

  it("leaves unrelated browsers path unchanged", () => {
    const foreign = ["/", "tmp", "/pw-empty-other/playwright"].join("");
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: foreign,
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: true,
      }),
    ).toBe(foreign);
  });
});

describe("e2e browser cache completeness", () => {
  it("lists chromium and chromium_headless_shell dirs from browsers.json names", () => {
    expect(e2eBrowserCacheDirNames(BOTH_BROWSERS)).toEqual([
      "chromium-1255",
      "chromium_headless_shell-1255",
    ]);
  });

  it("keeps sandbox path when only chromium exists without headless shell", () => {
    const required = e2eBrowserCacheDirNames(BOTH_BROWSERS);
    const exists = (path: string): boolean => path.endsWith("chromium-1255");
    expect(
      homeCacheHasAllRequiredBrowserDirs(HOME_CACHE, required, exists),
    ).toBe(false);
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: SANDBOX,
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: homeCacheHasAllRequiredBrowserDirs(
          HOME_CACHE,
          required,
          exists,
        ),
      }),
    ).toBe(SANDBOX);
  });

  it("remaps sandbox path when both chromium and headless shell dirs exist", () => {
    const required = e2eBrowserCacheDirNames(BOTH_BROWSERS);
    const exists = (path: string): boolean =>
      path.endsWith("chromium-1255") ||
      path.endsWith("chromium_headless_shell-1255");
    expect(
      homeCacheHasAllRequiredBrowserDirs(HOME_CACHE, required, exists),
    ).toBe(true);
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: SANDBOX,
        homeCacheDir: HOME_CACHE,
        hasAllRequiredBrowserDirs: homeCacheHasAllRequiredBrowserDirs(
          HOME_CACHE,
          required,
          exists,
        ),
      }),
    ).toBe(HOME_CACHE);
  });
});
