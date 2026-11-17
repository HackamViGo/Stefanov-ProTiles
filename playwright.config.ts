/**
 * @file browser smoke against a production Next.js build.
 */

import { defineConfig, devices } from "@playwright/test";

import { applyPlaywrightBrowsersPathOverride } from "./scripts/gates/resolvePlaywrightBrowsersPath";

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
    // Never attach to `next dev` on the same port (unknown SSG slugs 500 in dev).
    reuseExistingServer: process.env["PLAYWRIGHT_REUSE_SERVER"] === "1",
    timeout: 120_000,
  },
});
