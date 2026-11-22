// Logic (loader) — Test: readContentJson → parse → VM; SOURCE: src/logic/home/loadHomePage.ts.
import type { EXAMPLE_PageViewModel } from "../contracts/viewModel";
type RawTrust = {
  sectionLabel: string;
  points: { title: string; text: string }[];
};

function parseEXAMPLETrust(raw: unknown): RawTrust {
  return raw as RawTrust; // real parseX.ts throws on missing keys
}

function assembleEXAMPLEPage(trust: RawTrust): EXAMPLE_PageViewModel {
  return {
    hero: {
      id: "EXAMPLE_ID",
      label: "EXAMPLE_LABEL",
      titleLead: "EXAMPLE_TITLE_LEAD",
      titleItalic: "EXAMPLE_TITLE_ITALIC",
      text: "EXAMPLE_LEAD",
      primaryLabel: "EXAMPLE_CTA",
      primaryHref: "/EXAMPLE_SLUG",
      photoSrc: "/media/EXAMPLE.webp",
      photoAlt: "EXAMPLE_ALT",
    },
    trust: {
      label: trust.sectionLabel,
      points: trust.points.map((p, i) => ({
        number: String(i + 1).padStart(2, "0"),
        title: p.title,
        text: p.text,
      })),
    },
  };
}

// readContentJson → parse → assemble (real: src/logic/shared/readContentJson.ts).
export function loadEXAMPLEPage(): EXAMPLE_PageViewModel {
  const raw = {
    sectionLabel: "EXAMPLE_SECTION",
    points: [] as RawTrust["points"],
  };
  return assembleEXAMPLEPage(parseEXAMPLETrust(raw));
}
