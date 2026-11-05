/**
 * @file docs/standards/testing.md — unit tests for Logic and audit gates.
 */

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
