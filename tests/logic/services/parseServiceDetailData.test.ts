/**
 * @file service detail JSON parser.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseServiceDetailData } from "../../../src/logic/services/parseServiceDetailData";

const repoRoot = process.cwd();

function loadServiceJson(slug: string): unknown {
  return JSON.parse(
    readFileSync(join(repoRoot, `content/services/${slug}.json`), "utf8"),
  ) as unknown;
}

describe("parseServiceDetailData", () => {
  it("parses bathroom.json", () => {
    const model = parseServiceDetailData(
      loadServiceJson("bathroom"),
      "bathroom",
    );
    expect(model.chrome.title).toContain("баня");
    expect(model.sections.length).toBeGreaterThan(0);
    expect(model.storyImageSrc).toMatch(/^\/media\/services\//);
  });

  it("parses interior.json with optional CTA links", () => {
    const model = parseServiceDetailData(
      loadServiceJson("interior"),
      "interior",
    );
    expect(model.cta.contactsHref).toBe("/contacts");
    expect(model.cta.projectsHref).toBe("/projects");
  });

  it("parses exterior.json with subsections", () => {
    const model = parseServiceDetailData(
      loadServiceJson("exterior"),
      "exterior",
    );
    const decking = model.sections.find((s) => s.title.includes("Декинг"));
    expect(decking?.subsections?.length).toBeGreaterThan(0);
  });

  it("parses stairs.json", () => {
    const model = parseServiceDetailData(loadServiceJson("stairs"), "stairs");
    expect(model.slug).toBe("stairs");
    expect(model.cta.calculatorHref).toContain("staircase");
  });

  it("rejects slug mismatch", () => {
    expect(() =>
      parseServiceDetailData(loadServiceJson("bathroom"), "interior"),
    ).toThrow(/slug must be/);
  });
});
