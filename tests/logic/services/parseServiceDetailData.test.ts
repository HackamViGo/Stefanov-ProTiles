/**
 * @file service detail parser: the cta block of every page.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseServiceDetailData } from "../../../src/logic/services/parseServiceDetailData";

function bathroomWithCtaKey(key: string, value: string): unknown {
  const raw = JSON.parse(
    readFileSync(join(process.cwd(), "content/services/bathroom.json"), "utf8"),
  ) as { cta: Record<string, string> };
  raw.cta[key] = value;
  return raw;
}

describe("parseServiceDetailData cta", () => {
  // design: service-pages — End of every page
  it("keeps only heading, body and calculatorHref", () => {
    const cta = parseServiceDetailData(
      bathroomWithCtaKey("heading", "Въпрос?"),
      "bathroom",
    ).cta;
    expect(Object.keys(cta).sort()).toEqual([
      "body",
      "calculatorHref",
      "heading",
    ]);
  });

  // design: service-pages — End of every page
  it("rejects a cta that still carries the temporary note", () => {
    expect(() =>
      parseServiceDetailData(bathroomWithCtaKey("note", "x"), "bathroom"),
    ).toThrow(/note/);
  });

  // design: service-pages — End of every page
  it("rejects a cta that still carries a removed label or link", () => {
    for (const key of [
      "calculatorLabel",
      "contactsHref",
      "contactsLabel",
      "projectsHref",
      "projectsLabel",
    ]) {
      expect(() =>
        parseServiceDetailData(bathroomWithCtaKey(key, "/x"), "bathroom"),
      ).toThrow(key);
    }
  });
});
