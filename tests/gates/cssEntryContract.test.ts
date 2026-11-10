/**
 * @file layout gate: global CSS entry lives under ui/CSS only (ADR-0003).
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const GLOBALS = join("src", "ui", "CSS", "globals.css");
const LAYOUT = join("src", "app", "layout.tsx");
const LEGACY_THEME = join("src", "theme");
const LEGACY_APP_GLOBALS = join("src", "app", "globals.css");

describe("CSS entry contract", () => {
  it("keeps globals.css only under src/ui/CSS/", () => {
    expect(existsSync(GLOBALS)).toBe(true);
    expect(existsSync(LEGACY_APP_GLOBALS)).toBe(false);
  });

  it("forbids legacy src/theme/", () => {
    expect(existsSync(LEGACY_THEME)).toBe(false);
  });

  it("imports globals from ui/CSS in app layout", () => {
    const layout = readFileSync(LAYOUT, "utf8");
    expect(layout).toMatch(/ui\/CSS\/globals\.css/);
    expect(layout).not.toMatch(/['"]\.\/globals\.css['"]/);
  });
});
