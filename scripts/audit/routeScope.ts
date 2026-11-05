/**
 * @file docs/standards/testing.md — map files to page phases for localize output.
 */

const PREFIX_SCOPES: { prefix: string; scope: string }[] = [
  { prefix: "src/app/page.tsx", scope: "home" },
  { prefix: "src/components/organisms/home/", scope: "home" },
  { prefix: "src/site/marketing/loadHomePage.ts", scope: "home" },
  { prefix: "src/site/marketing/assembleHomePageViewModel.ts", scope: "home" },
  { prefix: "content/home-hero.json", scope: "home" },
  { prefix: "src/app/services/", scope: "services" },
  { prefix: "src/components/organisms/services/", scope: "services" },
  { prefix: "src/site/marketing/loadServicesPage.ts", scope: "services" },
  { prefix: "content/services.json", scope: "services" },
  { prefix: "src/app/projects/", scope: "projects" },
  { prefix: "src/components/organisms/projects/", scope: "projects" },
  { prefix: "src/site/marketing/loadProjectsPage.ts", scope: "projects" },
  { prefix: "content/projects.json", scope: "projects" },
  { prefix: "src/app/price-list/", scope: "price-list" },
  { prefix: "src/components/organisms/pricing/", scope: "price-list" },
  { prefix: "src/site/pricing/", scope: "price-list" },
  { prefix: "content/list-of-prices.json", scope: "price-list" },
  { prefix: "content/pricing-", scope: "price-list" },
  { prefix: "content/pricing-display-labels.json", scope: "price-list" },
  { prefix: "content/pricing/", scope: "price-list" },
  { prefix: "src/app/calculator/", scope: "calculator" },
  { prefix: "src/components/organisms/calculator/", scope: "calculator" },
  { prefix: "src/components/molecules/calculator/", scope: "calculator" },
  { prefix: "src/hooks/useBathroom", scope: "calculator" },
  { prefix: "src/site/calculator/", scope: "calculator" },
  { prefix: "content/calculator", scope: "calculator" },
  { prefix: "src/app/about-us/", scope: "about-us" },
  {
    prefix: "src/components/templates/AboutPageTemplate.tsx",
    scope: "about-us",
  },
  { prefix: "src/site/marketing/loadAboutPage.ts", scope: "about-us" },
  { prefix: "src/site/marketing/parseAboutData.ts", scope: "about-us" },
  { prefix: "content/about.json", scope: "about-us" },
  { prefix: "src/app/contacts/", scope: "contacts" },
  { prefix: "src/components/organisms/contacts/", scope: "contacts" },
  {
    prefix: "src/components/molecules/InquiryFormFields.tsx",
    scope: "contacts",
  },
  { prefix: "src/site/marketing/loadContactsPage.ts", scope: "contacts" },
  { prefix: "src/site/marketing/contactsPageTypes.ts", scope: "contacts" },
  { prefix: "src/hooks/useInquiryForm.ts", scope: "contacts" },
  { prefix: "content/contacts.json", scope: "contacts" },
  { prefix: "src/app/privacy-policy/", scope: "privacy-policy" },
  {
    prefix: "src/site/marketing/loadPrivacyPolicyPage.ts",
    scope: "privacy-policy",
  },
  {
    prefix: "src/site/marketing/parsePrivacyPolicyData.ts",
    scope: "privacy-policy",
  },
  { prefix: "content/privacy-policy.json", scope: "privacy-policy" },
  { prefix: "src/app/layout.tsx", scope: "shell" },
  { prefix: "src/components/molecules/BrandLockup.tsx", scope: "shell" },
  { prefix: "src/components/organisms/layout/", scope: "shell" },
  { prefix: "src/site/chrome/", scope: "shell" },
  { prefix: "content/site-meta.json", scope: "shell" },
  { prefix: "content/chrome-ui.json", scope: "shell" },
  { prefix: "content/navigation.json", scope: "shell" },
  { prefix: "content/footer.json", scope: "shell" },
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
    normalized === "content/page-hero.json" ||
    normalized.includes("parsePagesData")
  ) {
    matched.push("shared");
  }

  if (matched.length === 0) {
    matched.push("infra");
  }

  return [...new Set(matched)];
}
