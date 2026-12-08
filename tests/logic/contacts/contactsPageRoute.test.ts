/**
 * @file contacts route stands alone (K1-1).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("contacts route", () => {
  // spec: K1-1
  it("does not import calculator contracts", () => {
    const source = readFileSync(
      join(process.cwd(), "src/app/contacts/page.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/@\/contracts\/calculator\//);
    expect(source).not.toContain("ComingSoonTemplate");
    expect(source).toContain("loadContactsPage");
  });
});
