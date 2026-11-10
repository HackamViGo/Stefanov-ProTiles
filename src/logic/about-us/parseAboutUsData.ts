/**
 * @file validates content/about-us/about-us.json.
 */

import type { AboutUsPageViewModel } from "../../contracts/about-us/aboutUsPage";
import { assertNonEmptyString } from "../site/assertContentStrings";

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

function parseSection(
  raw: unknown,
  path: string,
): AboutUsPageViewModel["sections"][number] {
  assertRecord(raw, path);
  const record = raw;
  assertNonEmptyString(record["id"], `${path}.id`);
  assertNonEmptyString(record["title"], `${path}.title`);
  if (!Array.isArray(record["paragraphs"])) {
    throw new Error(`${path}.paragraphs must be an array`);
  }
  const paragraphs = record["paragraphs"].map((entry, index) => {
    assertNonEmptyString(entry, `${path}.paragraphs[${String(index)}]`);
    return entry;
  });
  if (paragraphs.length === 0) {
    throw new Error(`${path}.paragraphs must contain at least one paragraph`);
  }
  return {
    id: record["id"],
    title: record["title"],
    paragraphs,
  };
}

/**
 * Parses about-us.json after required-field checks.
 *
 * @param raw - Parsed about-us.json.
 * @returns About-us page article sections.
 * @throws {Error} When sections or required fields are invalid.
 */
export function parseAboutUsData(
  raw: unknown,
): Pick<AboutUsPageViewModel, "sections"> {
  assertRecord(raw, "about-us.json");
  const sectionsRaw = raw["sections"];
  if (!Array.isArray(sectionsRaw)) {
    throw new Error("about-us.json sections must be an array");
  }
  if (sectionsRaw.length === 0) {
    throw new Error(
      "about-us.json sections must contain at least one section",
    );
  }
  const sections = sectionsRaw.map((entry, index) =>
    parseSection(entry, `about-us.json sections[${String(index)}]`),
  );
  return { sections };
}
