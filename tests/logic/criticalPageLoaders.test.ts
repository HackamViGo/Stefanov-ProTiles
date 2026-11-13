/**
 * @file smoke loaders for public page slugs.
 */

import { describe, expect, it } from "vitest";
import { loadAboutUsPage } from "@/logic/about-us/loadAboutUsPage";
import { loadCalculatorPage } from "@/logic/calculator/loadCalculatorPage";
import { loadContactsPage } from "@/logic/contacts/loadContactsPage";
import { loadHomePage } from "@/logic/home/loadHomePage";
import { loadPriceListPage } from "@/logic/price-list/loadPriceListPage";
import { loadPrivacyPolicyPage } from "@/logic/privacy-policy/loadPrivacyPolicyPage";
import { loadProjectsPage } from "@/logic/projects/loadProjectsPage";
import { loadServicesPage } from "@/logic/services/loadServicesPage";
import { loadSiteChrome } from "@/logic/site/loadSiteChrome";
import { loadSiteMeta } from "@/logic/site/loadSiteMeta";

describe("critical page loaders", () => {
  it("loads site meta and chrome navigation", () => {
    const meta = loadSiteMeta();
    const chrome = loadSiteChrome();
    expect(chrome.header.links.length).toBeGreaterThan(0);
    expect(chrome.header.contactHref.startsWith("/")).toBe(true);
    expect(meta.documentTitles.contacts).toBeTruthy();
  });

  it("loads home, services, and contacts view models", () => {
    expect(loadHomePage().hero.titleLead.length).toBeGreaterThan(0);
    expect(loadServicesPage().items.length).toBeGreaterThan(0);
    const contacts = loadContactsPage();
    expect(contacts.serviceCategories.length).toBeGreaterThan(0);
    expect(contacts.form.submitLabel.length).toBeGreaterThan(0);
  });

  it("loads calculator, price list, privacy, about, and projects", () => {
    expect(Object.keys(loadCalculatorPage().flows).length).toBe(4);
    expect(loadPriceListPage().blocks.length).toBeGreaterThan(0);
    expect(loadPrivacyPolicyPage().paragraphs.length).toBeGreaterThan(0);
    expect(loadAboutUsPage().hero.title.length).toBeGreaterThan(0);
    expect(
      loadProjectsPage().gallery.collections.length,
    ).toBeGreaterThanOrEqual(0);
    expect(loadProjectsPage().emptyMessage.length).toBeGreaterThan(0);
  });
});
