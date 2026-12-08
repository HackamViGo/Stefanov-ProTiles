/**
 * @file docs/reference/gates.md — unit tests and contracts coverage thresholds.
 */

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      reportsDirectory: "coverage",
      include: [
        "src/contracts/calculator/**",
        "src/contracts/pricing/**",
        "src/contracts/handoff/**",
        "src/logic/pricing/**",
      ],
      thresholds: {
        lines: 85,
        branches: 80,
      },
    },
  },
});
