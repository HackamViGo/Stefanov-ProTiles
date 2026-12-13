/**
 * @file Hero, TrustStrip and CtaBanner render tests (C14-3, C14-4, C14-7).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CtaBanner } from "@/ui/components/organisms/home/CtaBanner";
import { Hero } from "@/ui/components/organisms/home/Hero";
import { TrustStrip } from "@/ui/components/organisms/home/TrustStrip";

describe("home organisms", () => {
  // spec: C14-3
  it("Hero sets only the italic part in <em>", () => {
    const html = renderToStaticMarkup(
      createElement(Hero, {
        id: "home",
        label: "l",
        titleLead: "Седем пъти мерим.",
        titleSecond: "Лепим веднъж –",
        titleItalic: "завинаги.",
        text: "t",
        primaryLabel: "p",
        primaryHref: "/services",
        secondaryLabel: "s",
        secondaryHref: "/projects",
        chip: "c",
        photoSrc: "/media/hero-luxury-bathroom-tiles.jpg",
        photoAlt: "a",
      }),
    );
    const h1 = /<h1>(.*?)<\/h1>/s.exec(html)?.[1] ?? "";
    expect(h1).toContain("Седем пъти мерим.");
    expect(h1).toContain("Лепим веднъж –");
    expect(h1).toContain("<em>завинаги.</em>");
    expect(h1.match(/<em>/g)).toHaveLength(1);
    expect(h1.replace(/<em>.*?<\/em>/, "")).toContain("Лепим веднъж –");
  });

  // spec: C14-4
  it("TrustStrip numbers 01..03 and renders two lines per point", () => {
    const html = renderToStaticMarkup(
      createElement(TrustStrip, {
        label: "l",
        points: [
          { number: "01", title: "a", lines: ["a1", "a2"] },
          { number: "02", title: "b", lines: ["b1", "b2"] },
          { number: "03", title: "c", lines: ["c1", "c2"] },
        ],
      }),
    );
    const numbers = [...html.matchAll(/<span>(0\d)<\/span>/g)].map((m) => m[1]);
    expect(numbers).toEqual(["01", "02", "03"]);
    expect(html.match(/class="trust-point__line"/g)).toHaveLength(6);
  });

  // spec: C14-7
  it("CtaBanner ends the h2 in <em> and has no text line", () => {
    const html = renderToStaticMarkup(
      createElement(CtaBanner, {
        variant: "section",
        label: "l",
        title: "Имате идея и желание, но не знаете дали е моментът и",
        titleItalic: "колко ще струва?",
        primaryLabel: "p",
        primaryHref: "/calculator",
        secondaryLabel: "s",
        secondaryHref: "/contacts",
      }),
    );
    expect(html).toMatch(/<h2>[^<]*<em>колко ще струва\?<\/em><\/h2>/);
    expect(html).not.toContain("<p>");
  });
});
