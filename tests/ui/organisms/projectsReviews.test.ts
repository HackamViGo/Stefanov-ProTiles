/**
 * @file ProjectsReviews render tests (C14-1, C14-8, C14-9, C14-10).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProjectsReviews } from "@/ui/components/organisms/home/ProjectsReviews";

const projects = {
  label: "Проекти",
  title: "Избрани обекти",
  empty: "Няма качени обекти.",
  previousLabel: "Предишен проект",
  nextLabel: "Следващ проект",
  items: [
    {
      href: "/projects",
      number: "01",
      title: "Баня",
      text: "t1",
      photoSrc: "/media/banya.jpeg",
      photoAlt: "a1",
    },
    {
      href: "/projects",
      number: "02",
      title: "Хол",
      text: "t2",
      photoSrc: "/media/interior.avif",
      photoAlt: "a2",
    },
  ],
};
const reviews = {
  label: "Отзиви",
  items: [{ quote: "Примерен отзив 1.", source: "ПРИМЕР · Варна" }],
};

function render(r: typeof reviews, p = projects): string {
  return renderToStaticMarkup(
    createElement(ProjectsReviews, { projects: p, reviews: r }),
  );
}

describe("ProjectsReviews", () => {
  // spec: C14-1
  it("puts the covers before the reviews, in one section", () => {
    const html = render(reviews);
    expect(html.match(/<section/g)).toHaveLength(1);
    expect(html.indexOf("project-covers")).toBeGreaterThan(-1);
    expect(html.indexOf("project-covers")).toBeLessThan(
      html.indexOf('role="region"'),
    );
    expect(html).not.toContain("projects-reviews--solo");
  });

  // spec: C14-8
  it("with no reviews the box is gone and the covers take the width", () => {
    const html = render({ label: "Отзиви", items: [] });
    expect(html).toContain("projects-reviews--solo");
    expect(html).not.toContain('role="region"');
    expect(html).not.toContain("Примерен");
  });

  // spec: C14-10
  it("labels both arrows from Data", () => {
    const html = render(reviews);
    expect(html).toContain('aria-label="Предишен проект"');
    expect(html).toContain('aria-label="Следващ проект"');
  });

  // spec: C14-8
  it("gives the review region no heading", () => {
    const html = render(reviews);
    const region = html.slice(html.indexOf('role="region"'));
    expect(region).not.toMatch(/<h[1-6]/);
  });

  // spec: C14-9
  it("renders every review visible before the browser takes over", () => {
    expect(render(reviews)).toContain('data-reveal="idle"');
  });

  // spec: C14-8
  it("shows the empty note when there are no projects", () => {
    const html = render(reviews, { ...projects, items: [] });
    expect(html).toContain("Няма качени обекти.");
    expect(html).not.toContain("project-covers");
  });

  // spec: C14-8
  it("renders two reviews with the same text, each with its own key", () => {
    const twin = { quote: "Същият отзив.", source: "ПРИМЕР · Варна" };
    const errors: unknown[][] = [];
    const original = console.error;
    console.error = (...args: unknown[]): void => {
      errors.push(args);
    };
    let html: string;
    try {
      html = render({ label: "Отзиви", items: [twin, twin] });
    } finally {
      console.error = original;
    }
    expect(html.match(/<article/g)).toHaveLength(2);
    expect(errors).toEqual([]);
  });
});
