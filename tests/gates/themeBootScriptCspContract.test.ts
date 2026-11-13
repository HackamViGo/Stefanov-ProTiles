/**
 * @file layout gate: theme boot inline script matches CSP hash in next.config.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { themeBootScript } from "@/ui/hooks/site/useThemeChoice";

const NEXT_CONFIG = join("next.config.ts");

describe("theme boot script CSP contract", () => {
  it("keeps THEME_BOOT_SCRIPT_SHA256 in sync with themeBootScript", () => {
    const digest = createHash("sha256")
      .update(themeBootScript)
      .digest("base64");
    const expected = `'sha256-${digest}'`;
    const config = readFileSync(NEXT_CONFIG, "utf8");
    expect(config).toContain(expected);
  });
});
