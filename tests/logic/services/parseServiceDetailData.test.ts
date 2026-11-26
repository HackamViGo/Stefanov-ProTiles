/**
 * @file service detail JSON parser.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  listServiceDetailStaticParams,
  loadServiceDetailMetadataFromRoute,
  loadServiceDetailPage,
} from "../../../src/logic/services/loadServiceDetailPage";
import { parseServiceDetailData } from "../../../src/logic/services/parseServiceDetailData";

const repoRoot = process.cwd();

function loadServiceJson(slug: string): unknown {
  return JSON.parse(
    readFileSync(join(repoRoot, `content/services/${slug}.json`), "utf8"),
  ) as unknown;
}

describe("parseServiceDetailData", () => {
  it("parses bathroom.json", () => {
    const model = parseServiceDetailData(
      loadServiceJson("bathroom"),
      "bathroom",
    );
    expect(model.chrome.title).toContain("баня");
    expect(model.sections.length).toBeGreaterThan(0);
    expect(model.storyImageSrc).toBeUndefined();
    expect(model.storyCompare).toEqual({
      beforeSrc: "/media/services/bathroom/before2-crop.avif",
      beforeAlt: "Баня преди ремонт — подготвени стени и инсталации.",
      afterSrc: "/media/services/bathroom/after.avif",
      afterAlt: "Баня с облицовка след ремонт.",
      sliderLabel: "Преди и след ремонта",
    });
    expect(model.zigzag).toBeUndefined();
  });

  it("parses interior.json with optional CTA links", () => {
    const model = parseServiceDetailData(
      loadServiceJson("interior"),
      "interior",
    );
    expect(model.cta.contactsHref).toBe("/contacts");
    expect(model.cta.projectsHref).toBe("/projects");
    expect(model.zigzag?.splitAfterSectionIndex).toBe(1);
    expect(model.zigzag?.secondStoryImageSrc).toMatch(/^\/media\/services\//);
  });

  it("parses exterior.json with subsections", () => {
    const model = parseServiceDetailData(
      loadServiceJson("exterior"),
      "exterior",
    );
    const decking = model.sections.find((s) => s.title.includes("Декинг"));
    expect(decking?.subsections?.length).toBeGreaterThan(0);
  });

  it("loads exterior with zigzag story photos", () => {
    const model = loadServiceDetailPage("exterior");
    expect(model.storyImageSrc).toBe(
      "/media/services/exterior/pasted-image.avif",
    );
    expect(model.zigzag?.splitAfterSectionIndex).toBe(0);
    expect(model.zigzag?.secondStoryImageSrc).toContain("decking.avif");
    expect(model.zigzag?.firstBandStackedImageSrc).toContain(
      "exterior-terrace-stone.avif",
    );
  });

  it("parses stairs.json", () => {
    const model = parseServiceDetailData(loadServiceJson("stairs"), "stairs");
    expect(model.slug).toBe("stairs");
    expect(model.cta.calculatorHref).toContain("staircase");
  });

  it("rejects slug mismatch", () => {
    expect(() =>
      parseServiceDetailData(loadServiceJson("bathroom"), "interior"),
    ).toThrow(/slug must be/);
  });

  it("loadServiceDetailPage rejects unknown slug", () => {
    expect(() => loadServiceDetailPage("not-a-service")).toThrow(
      /unknown service detail slug/,
    );
  });

  it("listServiceDetailStaticParams includes exterior", () => {
    const slugs = listServiceDetailStaticParams().map((entry) => entry.slug);
    expect(slugs).toContain("exterior");
    expect(slugs).toContain("interior");
  });

  it("loadServiceDetailMetadataFromRoute returns title for known slug", async () => {
    const meta = await loadServiceDetailMetadataFromRoute({
      params: Promise.resolve({ slug: "bathroom" }),
    });
    expect(meta).toEqual({
      title: loadServiceDetailPage("bathroom").chrome.title,
    });
  });

  it("loadServiceDetailMetadataFromRoute returns empty for unknown slug", async () => {
    const meta = await loadServiceDetailMetadataFromRoute({
      params: Promise.resolve({ slug: "not-a-service" }),
    });
    expect(meta).toEqual({});
  });
});
