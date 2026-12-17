/**
 * @file per-route metadata builders.
 */

import { describe, expect, it } from "vitest";
import { SERVICE_DETAIL_SLUGS } from "../../../src/logic/services/serviceDetailSlugs";
import { readContentJson } from "../../../src/logic/shared/readContentJson";
import {
  buildCalculatorMetadata,
  buildRouteMetadata,
  buildServiceDetailMetadata,
} from "../../../src/logic/site/buildRouteMetadata";
import { loadSiteMeta } from "../../../src/logic/site/loadSiteMeta";
import { parseSiteMeta } from "../../../src/logic/site/parseSiteMeta";
import {
  SITE_PATHS,
  servicePath,
} from "../../../src/contracts/site/siteRoutes";
import type { SiteDocumentTitleKey } from "../../../src/contracts/site/siteMeta";

const ROUTES: [SiteDocumentTitleKey, string][] = [
  ["home", SITE_PATHS.home],
  ["services", SITE_PATHS.services],
  ["projects", SITE_PATHS.projects],
  ["about-us", SITE_PATHS.aboutUs],
  ["privacy-policy", SITE_PATHS.privacyPolicy],
  ["price-list", SITE_PATHS.priceList],
  ["contacts", SITE_PATHS.contacts],
  ["calculator", SITE_PATHS.calculator],
];

const { siteName, titleSeparator } = loadSiteMeta();

/** Title string that Open Graph and Twitter repeat. */
function ogTitle(metadata: ReturnType<typeof buildRouteMetadata>): string {
  const title = metadata.title;
  return typeof title === "object" && title !== null && "absolute" in title
    ? title.absolute
    : (title as string);
}

/** Title as the browser shows it, after the layout template. */
function fullTitle(title: unknown): string {
  if (typeof title === "object" && title !== null && "absolute" in title) {
    return String(title.absolute);
  }
  return `${title as string}${titleSeparator}${siteName}`;
}

function expectComplete(
  metadata: ReturnType<typeof buildRouteMetadata>,
  path: string,
): void {
  expect(fullTitle(metadata.title).length).toBeLessThanOrEqual(60);
  expect(String(metadata.description).length).toBeGreaterThan(0);
  expect(String(metadata.description).length).toBeLessThanOrEqual(155);
  expect(metadata.alternates?.canonical).toBe(path);
  expect(metadata.openGraph).toMatchObject({
    title: ogTitle(metadata),
    description: metadata.description,
    url: path,
    siteName,
    locale: "bg_BG",
    type: "website",
  });
  expect(metadata.twitter).toMatchObject({
    card: "summary",
    title: ogTitle(metadata),
    description: metadata.description,
  });
}

describe("buildRouteMetadata", () => {
  // spec: C15-3
  // spec: C15-4
  it.each(ROUTES)(
    "%s has title, description, canonical, og and twitter",
    (key, path) => {
      const metadata = buildRouteMetadata(key, path);
      expect(ogTitle(metadata)).toContain(loadSiteMeta().documentTitles[key]);
      expectComplete(metadata, path);
    },
  );

  // spec: C15-3
  it("home title is the site name, separator and home title, within 60 chars", () => {
    const meta = loadSiteMeta();
    const expected = `${meta.siteName}${meta.titleSeparator}${meta.documentTitles.home}`;
    const metadata = buildRouteMetadata("home", SITE_PATHS.home);
    expect(metadata.title).toEqual({ absolute: expected });
    expect(ogTitle(metadata)).toBe(expected);
    expect(expected.length).toBeLessThanOrEqual(60);
  });

  // spec: C15-3
  // spec: C15-4
  it.each(SERVICE_DETAIL_SLUGS)(
    "service %s has its own complete metadata",
    (slug) => {
      const metadata = buildServiceDetailMetadata(slug);
      expect(metadata.title).toBe(loadSiteMeta().serviceDetails[slug]?.title);
      expectComplete(metadata, servicePath(slug));
    },
  );
});

describe("buildCalculatorMetadata", () => {
  // spec: C15-6
  it("keeps calculator pages out of the index but follows links", () => {
    const metadata = buildCalculatorMetadata("/kalkulator/banya");
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe("/kalkulator/banya");
  });
});

describe("parseSiteMeta copy fields", () => {
  const valid = readContentJson("content/site/site-meta.json") as Record<
    string,
    unknown
  >;

  // spec: C15-9
  it("throws when siteUrl is empty", () => {
    expect(() => parseSiteMeta({ ...valid, siteUrl: "" })).toThrow(/siteUrl/);
  });

  // spec: C15-9
  it("throws when siteUrl has a trailing slash", () => {
    expect(() =>
      parseSiteMeta({ ...valid, siteUrl: "https://protiles.bg/" }),
    ).toThrow(/siteUrl/);
  });

  // spec: C15-3
  it("throws when a description is empty", () => {
    const descriptions = {
      ...(valid["documentDescriptions"] as object),
      home: " ",
    };
    expect(() =>
      parseSiteMeta({ ...valid, documentDescriptions: descriptions }),
    ).toThrow(/documentDescriptions\.home/);
  });

  // spec: C15-3
  it("throws when a service description is missing", () => {
    const details = {
      ...(valid["serviceDetails"] as Record<string, object>),
      stairs: { title: "X", description: "" },
    };
    expect(() => parseSiteMeta({ ...valid, serviceDetails: details })).toThrow(
      /serviceDetails\.stairs\.description/,
    );
  });
});
