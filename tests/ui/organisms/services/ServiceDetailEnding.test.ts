/**
 * @file service detail end block: question, three actions, body line.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type {
  ServiceDetailActions,
  ServiceDetailCta,
} from "@/contracts/services/serviceDetailPage";
import { ServiceDetailEnding } from "@/ui/components/organisms/services/ServiceDetailEnding";

const cta: ServiceDetailCta = {
  heading: "Колко би струвала Вашата баня?",
  body: "Безплатен оглед и нула ангажимент.",
  calculatorHref: "/calculator?category=bathroom",
};

const actions: ServiceDetailActions = {
  calculatorLabel: "Към Калкулатора",
  inspectionHref: "/contacts",
  inspectionLabel: "Заявете оглед",
  call: null,
};

const call = {
  phone: "+359881234567",
  maskedLabel: "+359 88X XXX XXX",
  label: "Обадете се",
};

function render(next: ServiceDetailActions): string {
  return renderToStaticMarkup(
    createElement(ServiceDetailEnding, { cta, actions: next }),
  );
}

function hrefs(html: string): string[] {
  return [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map(
    (match) => match[1] ?? "",
  );
}

describe("ServiceDetailEnding", () => {
  // design: service-pages — End of every page
  it("renders two buttons and no call button when no phone is configured", () => {
    const html = render(actions);
    expect(hrefs(html)).toEqual([cta.calculatorHref, "/contacts"]);
    expect(html).toContain("Към Калкулатора");
    expect(html).toContain("Заявете оглед");
    expect(html).not.toContain("tel:");
    expect(html).not.toContain("service-detail__ending-call");
    expect(html).not.toContain("Обадете се");
  });

  // design: service-pages — End of every page
  it("renders both call controls when a phone is configured", () => {
    const html = render({ ...actions, call });
    // The number pill and the handset, both toggle buttons without a touch screen (K2-4).
    expect(html).toContain("service-detail__ending-call--pill");
    expect(html).toContain("service-detail__ending-call--icon");
    expect(html).toContain("+359 88X XXX XXX");
    expect(html).toContain('aria-label="Обадете се, +359 88X XXX XXX"');
    expect(html).toContain('aria-label="Обадете се"');
    // Both call controls are buttons here (no touch screen): only two links.
    expect(hrefs(html)).toEqual([cta.calculatorHref, "/contacts"]);
    expect(html).not.toContain(">Обадете се<");
  });

  // design: service-pages — End of every page
  it("renders the heading before the buttons and the body after them", () => {
    const html = render({ ...actions, call });
    const heading = html.indexOf(cta.heading);
    const firstButton = html.indexOf("Към Калкулатора");
    const lastButton = html.indexOf("+359 88X XXX XXX");
    const body = html.indexOf(cta.body);
    expect(heading).toBeGreaterThan(-1);
    expect(heading).toBeLessThan(firstButton);
    expect(firstButton).toBeLessThan(lastButton);
    expect(lastButton).toBeLessThan(body);
  });

  // design: service-pages — End of every page
  it("marks the heading as a subtitle", () => {
    expect(render(actions)).toContain(
      'class="service-detail__ending-prompt" role="doc-subtitle"',
    );
  });
});
