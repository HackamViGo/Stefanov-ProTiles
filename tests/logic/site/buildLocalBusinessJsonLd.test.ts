/**
 * @file LocalBusiness JSON-LD builder and script atom (C15-7).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildLocalBusinessJsonLd } from "@/logic/site/buildLocalBusinessJsonLd";
import { JsonLdScript } from "@/ui/components/atoms/JsonLdScript";

const FORBIDDEN = ["streetAddress", "address", "aggregateRating", "review"];

describe("buildLocalBusinessJsonLd", () => {
  it("omits telephone for undefined and empty phone", () => {
    // spec: C15-7
    expect(buildLocalBusinessJsonLd(undefined)).not.toHaveProperty("telephone");
    expect(buildLocalBusinessJsonLd("")).not.toHaveProperty("telephone");
    expect(buildLocalBusinessJsonLd("  ")).not.toHaveProperty("telephone");
  });

  it("includes telephone when a phone is given", () => {
    // spec: C15-7
    expect(buildLocalBusinessJsonLd("+359 88 000 0000")).toMatchObject({
      telephone: "+359 88 000 0000",
    });
  });

  it("has no address, rating or review anywhere", () => {
    // spec: C15-7
    const text = JSON.stringify(buildLocalBusinessJsonLd("+359 88 000 0000"));
    for (const key of FORBIDDEN) {
      expect(text).not.toContain(`"${key}"`);
    }
  });

  it("carries name, url, area and the owner's opening hours", () => {
    // spec: C15-7
    const data = buildLocalBusinessJsonLd(undefined);
    expect(data["@type"]).toBe("HomeAndConstructionBusiness");
    expect(data["name"]).toBe("Stefanov ProTiles");
    expect(data["url"]).toBe("https://protiles.bg");
    expect(data["areaServed"]).toEqual([{ "@type": "City", name: "Варна" }]);
    const rule = (days: string[], opens: string, closes: string) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days,
      opens,
      closes,
    });
    expect(data["openingHoursSpecification"]).toEqual([
      rule(["Monday"], "07:00", "16:00"),
      rule(["Tuesday"], "07:30", "16:00"),
      rule(["Wednesday", "Thursday", "Friday"], "07:00", "16:00"),
      rule(["Saturday"], "09:00", "14:00"),
    ]);
  });
});

describe("JsonLdScript", () => {
  it("escapes < and round-trips a closing script tag", () => {
    // spec: C15-7
    const value = "</script><b>x</b>";
    const html = renderToStaticMarkup(
      createElement(JsonLdScript, { data: { note: value } }),
    );
    const text = html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    expect(text).not.toContain("<");
    expect(html).toContain('type="application/ld+json"');
    expect((JSON.parse(text) as { note: string }).note).toBe(value);
  });
});
