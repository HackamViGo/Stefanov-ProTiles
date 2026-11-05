/**
 * @file UI-LOGIC-DATA.md — validates inner-page hero copy from pages.json.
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
 * Parses pages.json after a shape check.
 *
 * @param raw - Parsed pages.json.
 * @returns Route hero copy keyed by route id.
 */
export function parsePagesData(raw: unknown): PagesData {
  assertRecord(raw, "pages.json");
  const record = raw as Record<string, unknown>;
  const services = parsePageHeroBlock(record["services"], "pages.json services");
  const projectsHero = parsePageHeroBlock(record["projects"], "pages.json projects");
  assertNonEmptyString(
    projectsHero.emptyMessage,
    "pages.json projects.emptyMessage",
  );
  return {
    services,
    projects: {
      eyebrow: projectsHero.eyebrow,
      title: projectsHero.title,
      lead: projectsHero.lead,
      emptyMessage: projectsHero.emptyMessage,
    },
    "about-us": parsePageHeroBlock(record["about-us"], "pages.json about-us"),
    "privacy-policy": parsePageHeroBlock(
      record["privacy-policy"],
      "pages.json privacy-policy",
    ),
    "price-list": parsePageHeroBlock(
      record["price-list"],
      "pages.json price-list",
    ),
    contacts: parsePageHeroBlock(record["contacts"], "pages.json contacts"),
  };
}

/**
 * Parses about.json after a shape check.
 *
 * @param raw - Parsed about.json.
 * @returns About page articles.
 */
export function parseAboutData(raw: unknown): {
  sections: { id: string; title: string; paragraphs: string[] }[];
} {
  assertRecord(raw, "about.json");
  return raw as {
    sections: { id: string; title: string; paragraphs: string[] }[];
  };
}

/**
 * Parses privacy-policy.json after a shape check.
 *
 * @param raw - Parsed privacy-policy.json.
 * @returns Policy paragraphs.
 */
export function parsePrivacyPolicyData(raw: unknown): { paragraphs: string[] } {
  assertRecord(raw, "privacy-policy.json");
  return raw as { paragraphs: string[] };
}
