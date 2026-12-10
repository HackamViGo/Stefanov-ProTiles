---
kind: standard
id: plan
title: "Plan: goal, done, next"
status: active
created: 2026-12-09
updated: 2026-12-10
owner: human
---

## Goal

Launch the site on its own domain (`.bg` or `.com`) with an email on that
domain, a contact form that delivers to it, and search engines and AI agents
able to find it. The site serves a local tiling business in Varna and the
region, mobile first. A visitor gets an indicative price from the calculator,
sees the price list and the owner's projects, and contacts the owner.

## Done

- Price list and contacts pages. Contacts reads the calculator hand-off (#103).
- Calculator: bathroom, interior, exterior and staircase branches; catalog
  prices (#101); clearer QuestionBoard (#102); regressions against main
  (#99); card layout (#104).

## Next: before launch

Work top to bottom. For each step, `/sonnet` grills the owner and writes the
issues; the questions in brackets come first.

1. **Calculator done.** Close #105. The owner tests the preview and says
   "done"; then park `SPEC.md` into `docs/reference/calculator-spec.md`
   (a `gate-change` issue and an ADR).
2. **Domain and email.** Buy both now; keep the site out of search engines
   (`noindex`) until step 6, so they first see the finished site. (Which
   ending, which registrar, which mail provider, which address.)
3. **Contact form delivery.** The form sends to that email. Today there is no
   server route (`ADR-0011`), so this needs a new ADR; the owner enters the
   provider's keys. (Spam protection, what the visitor sees after sending.)
4. **Launch blockers.** `/services` on mobile; `/home` call-to-action targets
   (#77); the copy of every page that ships. (Which `/home` sections must be
   there on day one.)
5. **SEO and GEO.** Metadata base and Open Graph, `LocalBusiness` structured
   data, sitemap, robots, `llms.txt`, page titles and descriptions on the
   final copy. None exists yet. (Service area towns, business hours.)
6. **Launch.** Point the domain at Vercel, remove `noindex`, Google Search
   Console with the sitemap, Google Business Profile.

## Next: after launch

- `/home`: about-us, testimonials, the projects section.
- `/projects`: review and refactor, the owner's photos.
- Replace images, first on about-us and the home section.
- Typography everywhere: format, fonts, accents.

## How to keep this file

`/sonnet` owns it. Rewrite it at the end of each phase; do not append. Keep
each section to a few lines. Decisions go to `docs/adrs/` and issue #91, not
here.
