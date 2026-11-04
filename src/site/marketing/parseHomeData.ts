/**
 * @file UI-LOGIC-DATA.md — validates home-related Data JSON before mapping.
 */

type NavigationData = {
  links: { href: string; label: string }[];
  contactLabel: string;
  contactHref: string;
};

type TrustData = {
  sectionLabel: string;
  points: { title: string; text: string }[];
};

type CatalogItem = {
  id: string;
  href: string;
  title: string;
  summary: string;
  photoSrc: string;
  photoAlt: string;
  tall?: boolean;
};

type ServicesData = {
  sectionLabel: string;
  title: string;
  lead: string;
  items: CatalogItem[];
};

type ProjectsData = {
  sectionLabel: string;
  title: string;
  emptyMessage: string;
  items: CatalogItem[];
};

type TestimonialsData = {
  sectionLabel: string;
  title: string;
  items: { quote: string; source: string }[];
};

type HomeData = {
  hero: {
    label: string;
    titleLead: string;
    titleItalic: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    chip: string;
    photoSrc: string;
    photoAlt: string;
  };
  process: {
    label: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
    moreHref: string;
    moreLabel: string;
    steps: { title: string; text: string }[];
  };
  finalCta: {
    label: string;
    title: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  footer: {
    sentence: string;
    companyName: string;
  };
};

function assertRecord(value: unknown, label: string): void {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

/**
 * Parses navigation.json after a shape check.
 *
 * @param raw - Parsed navigation.json.
 * @returns Navigation data.
 */
export function parseNavigationData(raw: unknown): NavigationData {
  assertRecord(raw, "navigation.json");
  return raw as NavigationData;
}

/**
 * Parses trust-points.json after a shape check.
 *
 * @param raw - Parsed trust-points.json.
 * @returns Trust strip data.
 */
export function parseTrustData(raw: unknown): TrustData {
  assertRecord(raw, "trust-points.json");
  return raw as TrustData;
}

/**
 * Parses services.json after a shape check.
 *
 * @param raw - Parsed services.json.
 * @returns Services grid data.
 */
export function parseServicesData(raw: unknown): ServicesData {
  assertRecord(raw, "services.json");
  return raw as ServicesData;
}

/**
 * Parses projects.json after a shape check.
 *
 * @param raw - Parsed projects.json.
 * @returns Project gallery data.
 */
export function parseProjectsData(raw: unknown): ProjectsData {
  assertRecord(raw, "projects.json");
  return raw as ProjectsData;
}

/**
 * Parses testimonials.json after a shape check.
 *
 * @param raw - Parsed testimonials.json.
 * @returns Testimonials data.
 */
export function parseTestimonialsData(raw: unknown): TestimonialsData {
  assertRecord(raw, "testimonials.json");
  return raw as TestimonialsData;
}

/**
 * Parses home.json after a shape check.
 *
 * @param raw - Parsed home.json.
 * @returns Home page copy.
 */
export function parseHomeData(raw: unknown): HomeData {
  assertRecord(raw, "home.json");
  return raw as HomeData;
}
