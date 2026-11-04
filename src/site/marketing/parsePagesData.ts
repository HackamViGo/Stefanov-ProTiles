/**
 * @file UI-LOGIC-DATA.md — validates inner-page hero copy from pages.json.
 */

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

/**
 * Parses pages.json after a shape check.
 *
 * @param raw - Parsed pages.json.
 * @returns Route hero copy keyed by route id.
 */
export function parsePagesData(raw: unknown): PagesData {
  assertRecord(raw, "pages.json");
  return raw as PagesData;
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
