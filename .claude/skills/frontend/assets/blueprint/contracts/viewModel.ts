// Contract (view model) — Test: types and pure helpers only; no I/O (ARCHITECTURE.md).
// SOURCE: src/contracts/home/homePage.ts — Logic + template shared props.

export type EXAMPLE_PageViewModel = {
  hero: {
    id: string;
    label: string;
    titleLead: string;
    titleItalic: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    photoSrc: string;
    photoAlt: string;
  };
  trust: {
    label: string;
    points: { number: string; title: string; text: string }[];
  };
};
