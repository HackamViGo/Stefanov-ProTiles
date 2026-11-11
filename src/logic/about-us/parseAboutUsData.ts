/**
 * @file validates content/about-us/about-us.json.
 */

import type {
  AboutUsPageViewModel,
  AboutUsStandardIconId,
  AboutUsStandardItem,
} from "../../contracts/about-us/aboutUsPage";
import { assertNonEmptyString } from "../site/assertContentStrings";

const STANDARD_ICONS = new Set<AboutUsStandardIconId>([
  "schedule",
  "substrate",
  "silicone",
]);

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

function parseParagraphs(raw: unknown, path: string): string[] {
  if (!Array.isArray(raw)) {
    throw new Error(`${path} must be an array`);
  }
  const paragraphs = raw.map((entry, index) => {
    assertNonEmptyString(entry, `${path}[${String(index)}]`);
    return entry;
  });
  if (paragraphs.length === 0) {
    throw new Error(`${path} must contain at least one paragraph`);
  }
  return paragraphs;
}

function parseTitledBlock(
  raw: unknown,
  path: string,
): { title: string; paragraphs: string[] } {
  assertRecord(raw, path);
  assertNonEmptyString(raw["title"], `${path}.title`);
  return {
    title: raw["title"],
    paragraphs: parseParagraphs(raw["paragraphs"], `${path}.paragraphs`),
  };
}

function parseStandardItem(raw: unknown, path: string): AboutUsStandardItem {
  assertRecord(raw, path);
  assertNonEmptyString(raw["icon"], `${path}.icon`);
  const icon = raw["icon"];
  if (!STANDARD_ICONS.has(icon as AboutUsStandardIconId)) {
    throw new Error(
      `${path}.icon must be one of: schedule, substrate, silicone`,
    );
  }
  assertNonEmptyString(raw["title"], `${path}.title`);
  assertNonEmptyString(raw["body"], `${path}.body`);
  return {
    icon: icon as AboutUsStandardIconId,
    title: raw["title"],
    body: raw["body"],
  };
}

/**
 * Parses about-us.json after required-field checks.
 *
 * @param raw - Parsed about-us.json.
 * @returns About-us story content for the template.
 * @throws {Error} When required fields are invalid.
 */
export function parseAboutUsData(
  raw: unknown,
): Omit<AboutUsPageViewModel, "hero"> {
  assertRecord(raw, "about-us.json");
  assertNonEmptyString(raw["storyImageSrc"], "about-us.json storyImageSrc");
  assertNonEmptyString(raw["storyImageAlt"], "about-us.json storyImageAlt");
  assertNonEmptyString(raw["quote"], "about-us.json quote");
  const standardsRaw = raw["standards"];
  assertRecord(standardsRaw, "about-us.json standards");
  assertNonEmptyString(standardsRaw["title"], "about-us.json standards.title");
  const itemsRaw = standardsRaw["items"];
  if (!Array.isArray(itemsRaw)) {
    throw new Error("about-us.json standards.items must be an array");
  }
  if (itemsRaw.length === 0) {
    throw new Error("about-us.json standards.items must not be empty");
  }
  const items = itemsRaw.map((entry, index) =>
    parseStandardItem(entry, `about-us.json standards.items[${String(index)}]`),
  );
  return {
    storyImageSrc: raw["storyImageSrc"],
    storyImageAlt: raw["storyImageAlt"],
    whoWeAre: parseTitledBlock(raw["whoWeAre"], "about-us.json whoWeAre"),
    mission: parseTitledBlock(raw["mission"], "about-us.json mission"),
    standards: {
      title: standardsRaw["title"],
      items,
    },
    quote: raw["quote"],
  };
}
