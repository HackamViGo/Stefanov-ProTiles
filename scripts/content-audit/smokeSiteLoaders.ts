/**
 * @file smoke-call all page and chrome loaders.
 */

import { loadSiteChrome } from "../../src/logic/site/loadSiteChrome";
import { loadSiteMeta } from "../../src/logic/site/loadSiteMeta";
import { loadAboutUsPage } from "../../src/logic/about-us/loadAboutUsPage";
import { loadContactsPage } from "../../src/logic/contacts/loadContactsPage";
import { loadHomePage } from "../../src/logic/home/loadHomePage";
import { loadPrivacyPolicyPage } from "../../src/logic/privacy-policy/loadPrivacyPolicyPage";
import { loadProjectsPage } from "../../src/logic/projects/loadProjectsPage";
import { loadServiceDetailPage } from "../../src/logic/services/loadServiceDetailPage";
import { SERVICE_DETAIL_SLUGS } from "../../src/logic/services/serviceDetailSlugs";
import { loadServicesPage } from "../../src/logic/services/loadServicesPage";
import { loadCalculatorPage } from "../../src/logic/calculator/loadCalculatorPage";
import { loadPriceListPage } from "../../src/logic/price-list/loadPriceListPage";

type LoaderCall = { name: string; run: () => unknown };

const LOADERS: LoaderCall[] = [
  { name: "loadSiteMeta", run: () => loadSiteMeta() },
  { name: "loadSiteChrome", run: () => loadSiteChrome() },
  { name: "loadHomePage", run: () => loadHomePage() },
  { name: "loadServicesPage", run: () => loadServicesPage() },
  ...SERVICE_DETAIL_SLUGS.map((slug) => ({
    name: `loadServiceDetailPage(${slug})`,
    run: () => loadServiceDetailPage(slug),
  })),
  { name: "loadProjectsPage", run: () => loadProjectsPage() },
  { name: "loadPriceListPage", run: () => loadPriceListPage() },
  { name: "loadAboutUsPage", run: () => loadAboutUsPage() },
  { name: "loadContactsPage", run: () => loadContactsPage() },
  { name: "loadPrivacyPolicyPage", run: () => loadPrivacyPolicyPage() },
  { name: "loadCalculatorPage", run: () => loadCalculatorPage() },
];

/**
 * Invokes every public loader; throws the first error with loader name attached.
 *
 * @throws {Error} When a loader throws or returns invalid data.
 */
export function smokeSiteLoaders(): void {
  for (const loader of LOADERS) {
    try {
      loader.run();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`${loader.name} failed: ${message}`, { cause: error });
    }
  }
}
