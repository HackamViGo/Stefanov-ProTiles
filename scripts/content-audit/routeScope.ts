/**
 * @file map files to page phases for localize output.
 */

const PREFIX_SCOPES: { prefix: string; scope: string }[] = [
  { prefix: "src/app/home/page.tsx", scope: "home" },
  { prefix: "src/ui/components/templates/home/", scope: "home" },
  { prefix: "src/ui/components/organisms/home/", scope: "home" },
  { prefix: "src/contracts/home/", scope: "home" },
  { prefix: "src/logic/home/loadHomePage.ts", scope: "home" },
  { prefix: "src/logic/home/assembleHomePageViewModel.ts", scope: "home" },
  { prefix: "content/home/", scope: "home" },
  { prefix: "src/app/services/", scope: "services" },
  { prefix: "src/ui/components/templates/services/", scope: "services" },
  { prefix: "src/ui/components/organisms/services/", scope: "services" },
  { prefix: "src/contracts/services/", scope: "services" },
  { prefix: "src/logic/services/loadServicesPage.ts", scope: "services" },
  { prefix: "content/services/", scope: "services" },
  { prefix: "src/app/projects/", scope: "projects" },
  { prefix: "src/ui/components/templates/projects/", scope: "projects" },
  { prefix: "src/ui/components/organisms/projects/", scope: "projects" },
  { prefix: "src/contracts/projects/", scope: "projects" },
  { prefix: "src/logic/projects/loadProjectsPage.ts", scope: "projects" },
  { prefix: "content/projects/", scope: "projects" },
  { prefix: "src/app/price-list/", scope: "price-list" },
  { prefix: "src/ui/components/templates/price-list/", scope: "price-list" },
  { prefix: "src/ui/components/organisms/price-list/", scope: "price-list" },
  { prefix: "src/contracts/price-list/", scope: "price-list" },
  { prefix: "src/logic/price-list/", scope: "price-list" },
  { prefix: "src/logic/shared/loadPricingCatalog.ts", scope: "price-list" },
  { prefix: "src/logic/shared/pricingTypes.ts", scope: "price-list" },
  { prefix: "content/site/list-of-prices.json", scope: "price-list" },
  { prefix: "content/site/pricing-display-labels.json", scope: "price-list" },
  { prefix: "content/price-list/", scope: "price-list" },
  { prefix: "src/app/about-us/", scope: "about-us" },
  { prefix: "src/ui/components/templates/about-us/", scope: "about-us" },
  { prefix: "src/contracts/about-us/", scope: "about-us" },
  { prefix: "src/logic/about-us/loadAboutUsPage.ts", scope: "about-us" },
  { prefix: "src/logic/about-us/parseAboutUsData.ts", scope: "about-us" },
  { prefix: "content/about-us/", scope: "about-us" },
  { prefix: "src/app/calculator/", scope: "calculator" },
  { prefix: "src/ui/components/templates/calculator/", scope: "calculator" },
  { prefix: "src/ui/components/organisms/calculator/", scope: "calculator" },
  { prefix: "src/ui/components/molecules/calculator/", scope: "calculator" },
  { prefix: "src/ui/hooks/calculator/", scope: "calculator" },
  { prefix: "src/contracts/calculator/", scope: "calculator" },
  { prefix: "src/logic/calculator/", scope: "calculator" },
  { prefix: "content/calculator/", scope: "calculator" },
  { prefix: "src/app/contacts/", scope: "contacts" },
  { prefix: "src/ui/components/templates/contacts/", scope: "contacts" },
  { prefix: "src/ui/components/organisms/contacts/", scope: "contacts" },
  { prefix: "src/contracts/contacts/", scope: "contacts" },
  {
    prefix: "src/ui/components/molecules/InquiryFormFields.tsx",
    scope: "contacts",
  },
  { prefix: "src/logic/contacts/loadContactsPage.ts", scope: "contacts" },
  { prefix: "src/logic/contacts/contactsPageTypes.ts", scope: "contacts" },
  { prefix: "src/logic/contacts/processInquiry.ts", scope: "contacts" },
  { prefix: "src/ui/hooks/contacts/useInquiryForm.ts", scope: "contacts" },
  { prefix: "content/contacts/", scope: "contacts" },
  { prefix: "src/app/privacy-policy/", scope: "privacy-policy" },
  {
    prefix: "src/ui/components/templates/privacy-policy/",
    scope: "privacy-policy",
  },
  { prefix: "src/contracts/privacy-policy/", scope: "privacy-policy" },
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
  { prefix: "src/ui/components/templates/site/", scope: "shell" },
  { prefix: "src/ui/components/molecules/BrandLockup.tsx", scope: "shell" },
  { prefix: "src/ui/components/organisms/site/", scope: "shell" },
  { prefix: "src/ui/hooks/site/", scope: "shell" },
  { prefix: "src/logic/site/", scope: "shell" },
  { prefix: "src/contracts/site/", scope: "shell" },
  { prefix: "content/site/", scope: "shell" },
  { prefix: "src/logic/shared/parsePagesData.ts", scope: "shared" },
  { prefix: "src/ui/components/organisms/shared/", scope: "shared" },
  { prefix: "content/site/page-hero.json", scope: "shared" },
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

  if (matched.length === 0) {
    matched.push("infra");
  }

  return [...new Set(matched)];
}
