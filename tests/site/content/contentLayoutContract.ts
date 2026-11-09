/**
 * @file expected content/ layout after ADR-0002 (nine folders).
 */

/** Allowed top-level directories under content/ (plus non-dir files at root). */
export const CONTENT_TOP_DIRS = [
  "site",
  "home",
  "services",
  "projects",
  "price-list",
  "about-us",
  "privacy-policy",
  "contacts",
  "calculator",
] as const;

/** Root files allowed besides directories. */
export const CONTENT_ROOT_ALLOWLIST = new Set([
  "README.md",
  "cross-page-whitelist.yaml",
]);

/** Every JSON file after the refactor (repo-relative paths). */
export const EXPECTED_JSON_PATHS = [
  "content/site/site-meta.json",
  "content/site/chrome-ui.json",
  "content/site/navigation.json",
  "content/site/footer.json",
  "content/site/page-hero.json",
  "content/site/list-of-prices.json",
  "content/site/pricing-display-labels.json",
  "content/home/home-hero.json",
  "content/home/trust-points.json",
  "content/home/testimonials.json",
  "content/services/services.json",
  "content/projects/projects.json",
  "content/price-list/pricing-page.json",
  "content/about-us/about-us.json",
  "content/privacy-policy/privacy-policy.json",
  "content/contacts/contacts.json",
  "content/calculator/calculator-page.json",
  "content/calculator/inquiry-calculator-append.json",
  "content/calculator/bathroom.json",
  "content/calculator/interior.json",
  "content/calculator/exterior.json",
  "content/calculator/staircase.json",
] as const;

/** project.config.json data paths after refactor. */
export const PROJECT_CONFIG_CONTENT_PATHS: Record<string, string> = {
  services: "content/services/services.json",
  projects: "content/projects/projects.json",
  pricelist: "content/site/list-of-prices.json",
  navigation: "content/site/navigation.json",
  home: "content/home/home-hero.json",
  pages: "content/site/page-hero.json",
  aboutUs: "content/about-us/about-us.json",
  privacyPolicy: "content/privacy-policy/privacy-policy.json",
  priceListPage: "content/price-list/pricing-page.json",
  contacts: "content/contacts/contacts.json",
  inquiryCalculatorAppend: "content/calculator/inquiry-calculator-append.json",
  trust: "content/home/trust-points.json",
  testimonials: "content/home/testimonials.json",
  footer: "content/site/footer.json",
};
