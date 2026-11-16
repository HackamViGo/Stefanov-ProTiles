/**
 * @file unit: sandbox PLAYWRIGHT_BROWSERS_PATH remaps to home cache when present.
 */

import { describe, expect, it } from "vitest";

import { resolvePlaywrightBrowsersPath } from "../../scripts/gates/resolvePlaywrightBrowsersPath";

const HOME_CACHE = "/home/example/.cache/ms-playwright";
const SANDBOX =
  "/tmp/cursor-sandbox-cache/ac1ee16f466c1a3b45f427c38b50b509/playwright";

describe("resolvePlaywrightBrowsersPath", () => {
  it("leaves unset path unchanged", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: undefined,
        homeCacheDir: HOME_CACHE,
        hasChromiumForRevision: true,
      }),
    ).toBeUndefined();
  });

  it("leaves empty path unchanged", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: "",
        homeCacheDir: HOME_CACHE,
        hasChromiumForRevision: true,
      }),
    ).toBe("");
  });

  it("remaps sandbox path to home cache when chromium revision exists", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: SANDBOX,
        homeCacheDir: HOME_CACHE,
        hasChromiumForRevision: true,
      }),
    ).toBe(HOME_CACHE);
  });

  it("keeps sandbox path when home cache lacks chromium revision", () => {
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: SANDBOX,
        homeCacheDir: HOME_CACHE,
        hasChromiumForRevision: false,
      }),
    ).toBe(SANDBOX);
  });

  it("leaves unrelated browsers path unchanged", () => {
    const foreign = "/tmp/pw-empty-other/playwright";
    expect(
      resolvePlaywrightBrowsersPath({
        browsersPath: foreign,
        homeCacheDir: HOME_CACHE,
        hasChromiumForRevision: true,
      }),
    ).toBe(foreign);
  });
});
