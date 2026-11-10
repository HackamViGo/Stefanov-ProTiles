/**
 * @file docs/standards/testing.md — unit tests for Logic and audit gates.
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
      include: ["src/logic/**/*.ts", "src/contracts/**/*.ts"],
      exclude: [
        "**/*.d.ts",
        "src/app/**",
        "src/app/layout.tsx",
        "src/app/**/page.tsx",
        "src/app/api/**/route.ts",
        "src/ui/**",
      ],
    },
  },
});
