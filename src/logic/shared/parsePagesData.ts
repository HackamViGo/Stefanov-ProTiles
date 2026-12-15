/**
 * @file validates inner-page hero copy from page-hero.json.
 */

import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import {
  assertNonEmptyString,
  readRequiredStrings,
} from "../site/assertContentStrings";

type PageHeroCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  brand?: string;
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

/**
 * Parses one page-hero.json block with required eyebrow, title, and lead.
 *
 * @param raw - Hero object from JSON.
 * @param path - JSON path for error messages.
 * @returns Validated hero copy.
 */
export function parsePageHeroBlock(raw: unknown, path: string): PageHeroCopy {
  const record = assertJsonRecord(raw, path);
  const hero: PageHeroCopy = readRequiredStrings(record, path, [
    "eyebrow",
    "title",
    "lead",
  ] as const);
  if (record["brand"] !== undefined) {
    assertNonEmptyString(record["brand"], `${path}.brand`);
    hero.brand = record["brand"];
  }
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
  const record = assertJsonRecord(raw, "page-hero.json");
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
