/**
 * @file audit gates for content links, media paths, titles, and pricing rows.
 */

import { describe, expect, it } from "vitest";
import {
  formatContentReferenceFindings,
  scanContentReferences,
  type ContentReferenceFinding,
} from "../../scripts/content-audit/scanContentReferences";

const root = process.cwd();

function findingsFor(
  rule: ContentReferenceFinding["rule"],
): ContentReferenceFinding[] {
  return scanContentReferences(root).filter((f) => f.rule === rule);
}

describe("content references", () => {
  it("links in content/ point at registered App Router paths", () => {
    const findings = findingsFor("content.route");
    expect(findings, formatContentReferenceFindings(findings)).toEqual([]);
  });

  it("every /media/... path in content/ exists under public/media/", () => {
    const findings = findingsFor("content.media");
    expect(findings, formatContentReferenceFindings(findings)).toEqual([]);
  });

  it("page-hero.json keys match inner marketing routes", () => {
    const findings = findingsFor("content.pageHero");
    expect(findings, formatContentReferenceFindings(findings)).toEqual([]);
  });

  it("site-meta documentTitles cover every public route key", () => {
    const findings = findingsFor("content.documentTitle");
    expect(findings, formatContentReferenceFindings(findings)).toEqual([]);
  });

  it("price catalog has unique codes, section headings, and unit labels", () => {
    const findings = scanContentReferences(root).filter((f) =>
      f.rule.startsWith("pricing."),
    );
    expect(findings, formatContentReferenceFindings(findings)).toEqual([]);
  });
});
