/**
 * @file home copy from the design spec, read through loadHomePage (C14-12).
 */

import { describe, expect, it } from "vitest";

import { loadHomePage } from "@/logic/home/loadHomePage";
import { loadServicesPage } from "@/logic/services/loadServicesPage";

const CARD_TEXTS = [
  "Плочките са последното, което ще видите. Първо идва…",
  "Бързо, без изненади и без компромис. Дори когато…",
  "Студът разлепва плочките на терасата. Освен ако…",
  "По стълбите се познава майсторът, защото…",
];

describe("home copy: hero, trust, process, final CTA", () => {
  // spec: C14-12
  it("hero carries the final text", () => {
    const { hero } = loadHomePage();
    expect(hero.titleLead).toBe("Седем пъти мерим.");
    expect(hero.titleSecond).toBe("Лепим веднъж –");
    expect(hero.titleItalic).toBe("завинаги.");
    expect(hero.text).toBe(
      "Баня, под, тераса или стълбище – от керамика до естествен камък, във Варна и региона. Ние мислим за основата, Вие – за цвета на фугите.",
    );
    expect(hero.primaryLabel).toBe("Вижте услугите");
    expect(hero.primaryHref).toBe("/services");
    expect(hero.secondaryLabel).toBe("Вижте проектите ни");
    expect(hero.secondaryHref).toBe("/projects");
  });

  // spec: C14-12
  it("process text and steps carry the final text", () => {
    const { process } = loadHomePage();
    expect(process.text).toBe(
      "Всеки обект е различен, затова започваме с разбиране: каква е основата, какви материали трябват и какво позволява мястото.",
    );
    expect(process.moreLabel).toBe("Повече за нас ↗");
    expect(process.steps.map((s) => [s.title, s.text])).toEqual([
      [
        "Оглед и консултация",
        "Идваме на място, мерим и оглеждаме. Вие разказвате какво си представяте.",
      ],
      [
        "Подготовка и планиране",
        "Предлагаме Ви какви материали да вземете и в какъв ред да вървят нужните стъпки.",
      ],
      [
        "Професионално изпълнение",
        "Всякакви видове и формати, с правилното лепило за всяка плочка. Бързо, където може, бавно, където трябва.",
      ],
      [
        "Финален контрол",
        "Оглеждаме всичко заедно. Ако сте доволни, ние си тръгваме, а Вие – ако решите – оставяте отзив.",
      ],
    ]);
  });
});

describe("home copy: final CTA and trust", () => {
  // spec: C14-12
  it("final CTA carries the final text and has no text line", () => {
    const { finalCta } = loadHomePage();
    expect(finalCta.title).toBe(
      "Имате идея и желание, но не знаете дали е моментът и",
    );
    expect(finalCta.titleItalic).toBe("колко ще струва?");
    expect(finalCta.primaryLabel).toBe("Изчислете сега");
    expect(finalCta.primaryHref).toBe("/calculator");
    expect(finalCta.secondaryLabel).toBe("Свържете се с нас");
    expect(finalCta.secondaryHref).toBe("/contacts");
    expect(Object.keys(finalCta)).not.toContain("text");
  });

  // spec: C14-12
  it("trust points carry the final text", () => {
    const { trust } = loadHomePage();
    expect(trust.points.map((p) => [p.title, p.lines])).toEqual([
      [
        "10+ години опит",
        ["Под всяка плочка има история.", "Ние сме прочели повечето."],
      ],
      [
        "Опит и практика в Германия",
        ["Казват, че лошите навици остават.", "Нашият – вече не можем на око."],
      ],
      [
        "Прецизност в детайла",
        ["Звучи като реклама за Вас.", "Просто „лоши“ навици за нас."],
      ],
    ]);
  });

  // spec: C14-12
  it("services lead and card texts carry the final text", () => {
    const { services } = loadHomePage();
    expect(services.text).toBe(
      "Изберете откъде да започнем. Останалото го мислим ние.",
    );
    expect(services.items.map((i) => i.text)).toEqual(CARD_TEXTS);
  });

  // spec: C14-5
  it("services page cards carry the same texts in order", () => {
    expect(loadServicesPage().items.map((i) => i.text)).toEqual(CARD_TEXTS);
  });
});
