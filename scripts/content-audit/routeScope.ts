/**
 * @file map files to page phases for localize output.
 */

const PREFIX_SCOPES: { prefix: string; scope: string }[] = [
  { prefix: "src/app/home/page.tsx", scope: "home" },
  { prefix: "src/components/organisms/home/", scope: "home" },
  { prefix: "src/logic/home/loadHomePage.ts", scope: "home" },
  { prefix: "src/logic/home/assembleHomePageViewModel.ts", scope: "home" },
  { prefix: "content/home/", scope: "home" },
  { prefix: "src/app/services/", scope: "services" },
  { prefix: "src/components/organisms/services/", scope: "services" },
  { prefix: "src/logic/services/loadServicesPage.ts", scope: "services" },
  { prefix: "content/services/", scope: "services" },
  { prefix: "src/app/projects/", scope: "projects" },
  { prefix: "src/components/organisms/projects/", scope: "projects" },
  { prefix: "src/logic/projects/loadProjectsPage.ts", scope: "projects" },
  { prefix: "content/projects/", scope: "projects" },
  { prefix: "src/app/price-list/", scope: "price-list" },
  { prefix: "src/components/organisms/pricing/", scope: "price-list" },
  { prefix: "src/logic/price-list/", scope: "price-list" },
  { prefix: "src/logic/shared/loadPricingCatalog.ts", scope: "price-list" },
  { prefix: "src/logic/shared/pricingTypes.ts", scope: "price-list" },
  { prefix: "content/site/list-of-prices.json", scope: "price-list" },
  { prefix: "content/site/pricing-display-labels.json", scope: "price-list" },
  { prefix: "content/price-list/", scope: "price-list" },
  { prefix: "src/app/about-us/", scope: "about-us" },
  {
    prefix: "src/components/templates/AboutPageTemplate.tsx",
    scope: "about-us",
  },
  { prefix: "src/logic/about-us/loadAboutUsPage.ts", scope: "about-us" },
  { prefix: "src/logic/about-us/parseAboutUsData.ts", scope: "about-us" },
  { prefix: "content/about-us/", scope: "about-us" },
  { prefix: "src/app/calculator/", scope: "calculator" },
  { prefix: "src/components/organisms/calculator/", scope: "calculator" },
  { prefix: "src/components/molecules/calculator/", scope: "calculator" },
  { prefix: "src/logic/calculator/", scope: "calculator" },
  { prefix: "content/calculator/", scope: "calculator" },
  { prefix: "src/app/contacts/", scope: "contacts" },
  { prefix: "src/components/organisms/contacts/", scope: "contacts" },
  {
    prefix: "src/components/molecules/InquiryFormFields.tsx",
    scope: "contacts",
  },
  { prefix: "src/logic/contacts/loadContactsPage.ts", scope: "contacts" },
  { prefix: "src/logic/contacts/contactsPageTypes.ts", scope: "contacts" },
  { prefix: "src/logic/contacts/processInquiry.ts", scope: "contacts" },
  { prefix: "src/hooks/inquiry/useInquiryForm.ts", scope: "contacts" },
  { prefix: "content/contacts/", scope: "contacts" },
  { prefix: "src/app/privacy-policy/", scope: "privacy-policy" },
  {
    prefix: "src/logic/privacy-policy/loadPrivacyPolicyPage.ts",
    scope: "privacy-policy",
  },
  {
    prefix: "src/logic/privacy-policy/parsePrivacyPolicyData.ts",
    scope: "privacy-policy",
  },
  { prefix: "content/privacy-policy/", scope: "privacy-policy" },
  { prefix: "src/app/layout.tsx", scope: "shell" },
  { prefix: "src/components/molecules/BrandLockup.tsx", scope: "shell" },
  { prefix: "src/components/organisms/layout/", scope: "shell" },
  { prefix: "src/logic/site/", scope: "shell" },
  { prefix: "content/site/", scope: "shell" },
];

/**
 * Returns page-phase slugs used to group audit findings.
 *
 * @param repoRelativePath - Path relative to repo root, forward slashes.
 * @returns Scope labels for localize output.
 */
export function scopesForPath(repoRelativePath: string): string[] {
  const normalized = repoRelativePath.replace(/\\/g, "/");
  const matched: string[] = [];

  for (const entry of PREFIX_SCOPES) {
    if (normalized.startsWith(entry.prefix) || normalized === entry.prefix) {
      matched.push(entry.scope);
    }
  }

  if (
    normalized === "content/site/page-hero.json" ||
    normalized.includes("parsePagesData")
  ) {
    matched.push("shared");
  }

  if (matched.length === 0) {
    matched.push("infra");
  }

  return [...new Set(matched)];
}
