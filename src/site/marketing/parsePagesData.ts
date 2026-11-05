/**
 * @file UI-LOGIC-DATA.md — validates inner-page hero copy from page-hero.json.
 */

import { assertNonEmptyString } from "./assertContentStrings";

type PageHeroCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  emptyMessage?: string;
};

type PagesData = {
  services: PageHeroCopy;
  projects: PageHeroCopy & { emptyMessage: string };
  "about-us": PageHeroCopy;
  "privacy-policy": PageHeroCopy;
  "price-list": PageHeroCopy;
  contacts: PageHeroCopy;
};

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

function parsePageHeroBlock(raw: unknown, path: string): PageHeroCopy {
  assertRecord(raw, path);
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["eyebrow"], `${path}.eyebrow`);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["lead"], `${path}.lead`);
  const hero: PageHeroCopy = {
    eyebrow: record["eyebrow"],
    title: record["title"],
    lead: record["lead"],
  };
  if (record["emptyMessage"] !== undefined) {
    assertNonEmptyString(record["emptyMessage"], `${path}.emptyMessage`);
    hero.emptyMessage = record["emptyMessage"];
  }
  return hero;
}

/**
 * Parses page-hero.json after a shape check.
 *
 * @param raw - Parsed page-hero.json.
 * @returns Route hero copy keyed by route id.
 */
export function parsePagesData(raw: unknown): PagesData {
  assertRecord(raw, "page-hero.json");
  const record = raw as Record<string, unknown>;
  const services = parsePageHeroBlock(
    record["services"],
    "page-hero.json services",
  );
  const projectsHero = parsePageHeroBlock(
    record["projects"],
    "page-hero.json projects",
  );
  assertNonEmptyString(
    projectsHero.emptyMessage,
    "page-hero.json projects.emptyMessage",
  );
  return {
    services,
    projects: {
      eyebrow: projectsHero.eyebrow,
      title: projectsHero.title,
      lead: projectsHero.lead,
      emptyMessage: projectsHero.emptyMessage,
    },
    "about-us": parsePageHeroBlock(
      record["about-us"],
      "page-hero.json about-us",
    ),
    "privacy-policy": parsePageHeroBlock(
      record["privacy-policy"],
      "page-hero.json privacy-policy",
    ),
    "price-list": parsePageHeroBlock(
      record["price-list"],
      "page-hero.json price-list",
    ),
    contacts: parsePageHeroBlock(record["contacts"], "page-hero.json contacts"),
  };
}
