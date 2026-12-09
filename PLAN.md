---
kind: standard
id: plan
title: "Plan: goal, done, next"
status: active
created: 2026-12-09
updated: 2026-12-09
owner: human
---

## Goal

Launch the site on its official domain (`.bg` or `.com`) with a working
contact email. The site serves a local tiling business in Varna and the
region, mobile first. A visitor gets an indicative price from the calculator,
sees the price list and the owner's projects, and contacts the owner.

## Done

- The price list and contacts pages are built.
- The calculator has bathroom, interior, exterior and staircase branches.
  Exterior options use catalog prices (#101). The QuestionBoard text is
  clearer (#102).

## Next: before launch

1. Finish the calculator: fix the open bugs and the small details. When the
   owner says the calculator is done, park `SPEC.md`: move it to
   `docs/reference/calculator-spec.md` and point `lint:spec-ids` at it (a
   `gate-change` issue and an ADR). Tests keep their rule IDs.
2. Finish `/home`: new CTA targets, the about-us section, testimonials, the
   final call to action, the projects section.
3. `/projects`: review the code, refactor if needed, add the owner's photos.
4. `/services`: fix the mobile version.
5. Replace images, first on the about-us page and the home section.
6. Review and rewrite the site copy where it needs it.
7. SEO and GEO, complete, on the final copy.
8. Launch: buy the domain, set up the contact email, turn on the contact form.
   The domain comes last, so search engines first see the finished site.

## Next: after launch

- Typography everywhere: format, fonts, accents.

## How to keep this file

Rewrite it at the end of each phase; do not append. Keep each section to a few
lines. Decisions go to `docs/adrs/` and issue #91, not here.
