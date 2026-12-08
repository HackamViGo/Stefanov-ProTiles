/**
 * @file browser smoke against a production Next.js build.
 */

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const SANDBOX_PREFIX = "/tmp/cursor-sandbox-cache";

function applyPlaywrightBrowsersPathOverride(): void {
  const current = process.env["PLAYWRIGHT_BROWSERS_PATH"];
  if (current === undefined || current === "") {
    return;
  }
  const underSandbox =
    current === SANDBOX_PREFIX || current.startsWith(`${SANDBOX_PREFIX}/`);
  if (!underSandbox) {
    return;
  }
  const homeCacheDir = join(homedir(), ".cache", "ms-playwright");
  try {
    const fromRepo = createRequire(join(process.cwd(), "package.json"));
    const playwrightTestEntry = fromRepo.resolve("@playwright/test");
    const fromPlaywright = createRequire(playwrightTestEntry);
    const corePackageJson = fromPlaywright.resolve(
      "playwright-core/package.json",
    );
    const browsersJsonPath = join(dirname(corePackageJson), "browsers.json");
    const raw = JSON.parse(readFileSync(browsersJsonPath, "utf8")) as {
      browsers?: { name?: string; revision?: string }[];
    };
    const browsers = Array.isArray(raw.browsers) ? raw.browsers : [];
    const required = browsers.flatMap((b) => {
      if (
        typeof b.name !== "string" ||
        typeof b.revision !== "string" ||
        (b.name !== "chromium" && b.name !== "chromium-headless-shell")
      ) {
        return [];
      }
      return [`${b.name.replace(/-/g, "_")}-${b.revision}`];
    });
    if (
      required.length > 0 &&
      required.every((name) => existsSync(join(homeCacheDir, name)))
    ) {
      process.env["PLAYWRIGHT_BROWSERS_PATH"] = homeCacheDir;
    }
  } catch {
    /* keep sandbox path */
  }
}

applyPlaywrightBrowsersPathOverride();

const host = "127.0.0.1";
const port = process.env["PLAYWRIGHT_PORT"] ?? "3099";
const baseURL = `http://${host}:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] ? 1 : 0,
  ...(process.env["CI"] ? { workers: 1 as const } : {}),
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `pnpm exec next start --hostname ${host} --port ${port}`,
    url: baseURL,
    reuseExistingServer: process.env["PLAYWRIGHT_REUSE_SERVER"] === "1",
    timeout: 120_000,
  },
});
