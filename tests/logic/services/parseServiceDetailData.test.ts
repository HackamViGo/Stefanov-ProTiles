/**
 * @file service detail parser: the cta block of every page.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseServiceDetailData } from "../../../src/logic/services/parseServiceDetailData";

function noReveal(ref: string): never {
  throw new Error(`unexpected revealRef ${ref}`);
}

function bathroomRaw(): Record<string, unknown> {
  return JSON.parse(
    readFileSync(join(process.cwd(), "content/services/bathroom.json"), "utf8"),
  ) as Record<string, unknown>;
}

function bathroomWithCtaKey(key: string, value: string): unknown {
  const raw = JSON.parse(
    readFileSync(join(process.cwd(), "content/services/bathroom.json"), "utf8"),
  ) as { cta: Record<string, string> };
  raw.cta[key] = value;
  return raw;
}

describe("parseServiceDetailData cta", () => {
  // design: service-pages — End of every page
  it("keeps only heading, body and calculatorHref", () => {
    const cta = parseServiceDetailData(
      bathroomWithCtaKey("heading", "Въпрос?"),
      "bathroom",
      noReveal,
    ).cta;
    expect(Object.keys(cta).sort()).toEqual([
      "body",
      "calculatorHref",
      "heading",
    ]);
  });

  // design: service-pages — End of every page
  it("rejects a cta that still carries the temporary note", () => {
    expect(() =>
      parseServiceDetailData(
        bathroomWithCtaKey("note", "x"),
        "bathroom",
        noReveal,
      ),
    ).toThrow(/note/);
  });

  // design: service-pages — End of every page
  it("rejects a cta that still carries a removed label or link", () => {
    for (const key of [
      "calculatorLabel",
      "contactsHref",
      "contactsLabel",
      "projectsHref",
      "projectsLabel",
    ]) {
      expect(() =>
        parseServiceDetailData(
          bathroomWithCtaKey(key, "/x"),
          "bathroom",
          noReveal,
        ),
      ).toThrow(key);
    }
  });
});

describe("parseServiceDetailData bands", () => {
  // design: service-pages — Code
  it("parses the bathroom page into a compare band, then a photo band", () => {
    const data = parseServiceDetailData(bathroomRaw(), "bathroom", noReveal);
    expect(data.bands).toHaveLength(2);
    expect(data.bands[0]?.sectionIndexes).toEqual([0, 1]);
    expect(data.bands[0]?.visual?.kind).toBe("compare");
    expect(data.bands[1]?.sectionIndexes).toEqual([2, 3]);
    expect(data.bands[1]?.visualSide).toBe("start");
    expect(data.bands[1]?.visual?.kind).toBe("image");
  });

  // design: service-pages — Code
  it("rejects every field the band model replaced", () => {
    for (const key of [
      "storyImageSrc",
      "storyImageAlt",
      "storyCompare",
      "zigzag",
      "stairsReveal",
    ]) {
      const raw = { ...bathroomRaw(), [key]: {} };
      expect(() => parseServiceDetailData(raw, "bathroom", noReveal)).toThrow(
        key,
      );
    }
  });

  // design: service-pages — Code
  it("rejects a page with no bands", () => {
    const raw = bathroomRaw();
    delete raw["bands"];
    expect(() => parseServiceDetailData(raw, "bathroom", noReveal)).toThrow(
      /bands/,
    );
  });

  // design: service-pages — Code
  it("rejects bands that leave a section out", () => {
    const raw = bathroomRaw();
    const [, band] = raw["bands"] as { sectionIndexes: number[] }[];
    if (band === undefined) throw new Error("bathroom has no second band");
    band.sectionIndexes = [2];
    expect(() => parseServiceDetailData(raw, "bathroom", noReveal)).toThrow(
      /3 of 4|covers/,
    );
  });
});

describe("parseServiceDetailData intro", () => {
  function bathroomWithIntro(intro: Record<string, unknown>): unknown {
    const raw = bathroomRaw() as { intro: Record<string, unknown> };
    return { ...raw, intro: { ...raw.intro, ...intro } };
  }

  // design: service-pages — Interior
  it("reads the statement flag and keeps the line breaks of the interior intro", () => {
    const raw = JSON.parse(
      readFileSync(
        join(process.cwd(), "content/services/interior.json"),
        "utf8",
      ),
    ) as unknown;
    const intro = parseServiceDetailData(raw, "interior", noReveal).intro;
    expect(intro.statement).toBe(true);
    expect(intro.paragraphs[0]?.split("\n")).toEqual([
      "Плочките вкъщи се гледат отблизо и с години.",
      "Стига една крива фуга и после",
      "виждате само нея.",
    ]);
  });

  // design: service-pages — Interior
  it("leaves the statement off on a page that does not ask for it", () => {
    const intro = parseServiceDetailData(
      bathroomRaw(),
      "bathroom",
      noReveal,
    ).intro;
    expect(intro.statement).toBeUndefined();
  });

  // design: service-pages — Interior
  it("rejects an unknown intro field and a false statement", () => {
    expect(() =>
      parseServiceDetailData(
        bathroomWithIntro({ big: true }),
        "bathroom",
        noReveal,
      ),
    ).toThrow("intro.big");
    expect(() =>
      parseServiceDetailData(
        bathroomWithIntro({ statement: false }),
        "bathroom",
        noReveal,
      ),
    ).toThrow("intro.statement");
  });
});

describe("parseServiceDetailData devNote", () => {
  // design: service-pages — Code
  it("passes a devNote string through and omits it when absent", () => {
    const raw = { ...bathroomRaw(), devNote: "Temporary" };
    expect(parseServiceDetailData(raw, "bathroom", noReveal).devNote).toBe(
      "Temporary",
    );
    expect(
      "devNote" in parseServiceDetailData(bathroomRaw(), "bathroom", noReveal),
    ).toBe(false);
  });

  // design: service-pages — Code
  it("rejects an empty or non-string devNote", () => {
    for (const bad of ["", 7, null, ["x"]]) {
      const raw = { ...bathroomRaw(), devNote: bad };
      expect(() => parseServiceDetailData(raw, "bathroom", noReveal)).toThrow(
        /devNote/,
      );
    }
  });
});
