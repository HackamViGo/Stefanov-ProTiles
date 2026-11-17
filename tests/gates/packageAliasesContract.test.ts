/**
 * @file Locks `all` and `check:full` to exactly `pnpm run check`.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("package script aliases", () => {
  it("keeps all and check:full as pnpm run check", () => {
    const pkg = JSON.parse(
      readFileSync(join(process.cwd(), "package.json"), "utf8"),
    ) as { scripts: Record<string, string> };
    expect(pkg.scripts["all"]).toBe("pnpm run check");
    expect(pkg.scripts["check:full"]).toBe("pnpm run check");
  });
});
