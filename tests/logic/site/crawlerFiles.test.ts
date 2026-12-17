/**
 * @file coverage for sitemap.xml, robots.txt and llms.txt.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildRobotsTxt,
  buildSitemapXml,
  listSitemapUrls,
} from "@/logic/site/buildCrawlerFiles";
import { SITE_PATHS, servicePath } from "@/contracts/site/siteRoutes";
import { loadSiteUrl } from "@/logic/site/loadSiteUrl";
import { listPublishedProjectGallerySlugs } from "@/logic/projects/projectsManifestSlugs";

const siteUrl = loadSiteUrl();

describe("sitemap", () => {
  it("lists the published routes with absolute URLs and no calculator", () => {
    // spec: C15-5
    const slugs = listPublishedProjectGallerySlugs();
    const expected = [
      "/",
      "/uslugi",
      servicePath("bathroom"),
      servicePath("interior"),
      servicePath("exterior"),
      servicePath("stairs"),
      "/proekti",
      ...slugs.map((slug) => `/proekti/${slug}`),
      "/za-nas",
      "/kontakti",
      "/ceni",
      "/poveritelnost",
    ].map((path) => `${siteUrl}${path}`);
    expect(listSitemapUrls()).toEqual(expected);
    const xml = buildSitemapXml();
    expect(xml).not.toContain("/kalkulator");
    expect([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual(
      expected,
    );
    expect(xml).not.toMatch(/priority|changefreq|lastmod/);
  });
});

describe("robots", () => {
  it("allows everything and names the sitemap", () => {
    // spec: C15-6
    expect(buildRobotsTxt()).toBe(
      `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    );
  });
});

describe("llms.txt", () => {
  const text = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");

  it("links exactly the Bulgarian paths, built from the site URL", () => {
    // spec: C15-8
    // WHY: llms.txt is a static file, so its URLs are literals; this equality
    // check keeps them from drifting away from siteUrl and the route contract.
    const links = [...text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map(
      (match) => match[1],
    );
    const expected = [
      ...Object.values(SITE_PATHS).filter(
        (path) => path !== SITE_PATHS.calculator,
      ),
      servicePath("bathroom"),
      servicePath("interior"),
      servicePath("exterior"),
      servicePath("stairs"),
    ].map((path) => `${siteUrl}${path}`);
    expect([...links].sort()).toEqual([...expected].sort());
    expect(text).not.toContain("/services");
    expect(text).not.toContain(SITE_PATHS.calculator);
  });
});
