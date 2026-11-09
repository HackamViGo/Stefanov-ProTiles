/**
 * @file smoke-call all page and chrome loaders.
 */

import { loadSiteChrome } from "../../src/site/chrome/loadSiteChrome";
import { loadSiteMeta } from "../../src/site/chrome/loadSiteMeta";
import { loadAboutUsPage } from "../../src/site/marketing/loadAboutUsPage";
import { loadContactsPage } from "../../src/site/marketing/loadContactsPage";
import { loadHomePage } from "../../src/site/marketing/loadHomePage";
import { loadPrivacyPolicyPage } from "../../src/site/marketing/loadPrivacyPolicyPage";
import { loadProjectsPage } from "../../src/site/marketing/loadProjectsPage";
import { loadServicesPage } from "../../src/site/marketing/loadServicesPage";
import { loadCalculatorPage } from "../../src/site/calculator/loadCalculatorPage";
import { loadPriceListPage } from "../../src/site/pricing/loadPriceListPage";

type LoaderCall = { name: string; run: () => unknown };

const LOADERS: LoaderCall[] = [
  { name: "loadSiteMeta", run: () => loadSiteMeta() },
  { name: "loadSiteChrome", run: () => loadSiteChrome() },
  { name: "loadHomePage", run: () => loadHomePage() },
  { name: "loadServicesPage", run: () => loadServicesPage() },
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
