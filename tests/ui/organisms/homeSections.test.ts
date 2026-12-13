/**
 * @file Hero, TrustStrip and CtaBanner render tests (C14-3, C14-4, C14-7, C14-14).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CtaBanner } from "@/ui/components/organisms/home/CtaBanner";
import { ProcessSection } from "@/ui/components/organisms/home/ProcessSection";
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

describe("home process organism", () => {
  // spec: C14-6
  it("ProcessSection shows an icon and a step label per step, and a path", () => {
    const icons = [
      "step-inspection",
      "step-planning",
      "step-execution",
      "step-final",
    ] as const;
    const html = renderToStaticMarkup(
      createElement(ProcessSection, {
        id: "process",
        label: "l",
        title: "t",
        text: "x",
        photoSrc: "/media/process-precision-finishing.jpg",
        photoAlt: "a",
        steps: icons.map((icon, index) => ({
          number: `0${String(index + 1)}`,
          label: `Стъпка ${String(index + 1)}`,
          icon,
          title: `title ${String(index)}`,
          text: `text ${String(index)}`,
        })),
      }),
    );
    const found = [...html.matchAll(/site-icon--(step-[a-z]+)/g)].map(
      (m) => m[1],
    );
    expect(found).toEqual([...icons]);
    const labels = [
      ...html.matchAll(/<span class="steps__label">([^<]*)<\/span>/g),
    ].map((m) => m[1]);
    expect(labels).toEqual(["Стъпка 1", "Стъпка 2", "Стъпка 3", "Стъпка 4"]);
    expect(html).toMatch(/<svg[^>]*steps__path[^>]*aria-hidden="true"/);
  });
});

describe("button row", () => {
  // spec: C14-14
  it("puts the two hero buttons in one equal-width row", () => {
    const html = renderToStaticMarkup(
      createElement(Hero, {
        id: "home",
        label: "l",
        titleLead: "a",
        titleSecond: "b",
        titleItalic: "c",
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
    expect(html).toMatch(
      /<div class="hero-actions button-row"><a class="button button--primary"[^>]*>p<\/a><a class="button button--secondary"[^>]*>s<\/a><\/div>/,
    );
  });
});
