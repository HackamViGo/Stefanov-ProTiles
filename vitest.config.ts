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
      include: [
        "src/logic/**/*.ts",
        "src/contracts/**/*.ts",
        "scripts/check-*.ts",
        "scripts/content-audit/*.ts",
      ],
      exclude: [
        "**/*.d.ts",
        "src/app/**",
        "src/app/layout.tsx",
        "src/app/**/page.tsx",
        "src/app/api/**/route.ts",
        "src/ui/**",
        "scripts/check-test-registry.ts",
        "scripts/approve-test-registry.ts",
        "scripts/check-tsdoc.ts",
        "scripts/check-next-typescript.ts",
        "scripts/content-audit/run-localize.ts",
        "scripts/content-audit/scanContentArchitecture.ts",
        "scripts/content-audit/scanContentReferences.ts",
      ],
    },
  },
});
