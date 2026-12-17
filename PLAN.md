---
kind: standard
id: plan
title: "Plan: what is left"
status: active
created: 2026-12-09
updated: 2026-12-17
owner: human
---

Launch the site on its own domain with an email on that domain, a contact form
that opens the visitor's mail to it (`ADR-0039`), and search engines and AI
agents able to find it. A local tiling business in Varna and the region, mobile
first: a visitor gets an indicative price, sees the price list and the
projects, and contacts the owner.

A checklist of what is left, in the owner's order of work. One `##` per page or
milestone, one line of 2-3 words per open item. A line leaves when its work
lands on `dev`. Work is tracked here and in `docs/superpowers/` plans, not in
GitHub issues (#119–#122 were the last); decisions go into ADRs.

The domain protiles.bg is bought (2026-12-13) and shows a "coming soon" page
on a separate Netlify project. Until mail on the domain works, the site uses a
temporary Gmail address that the owner gives; it stays out of the repo. The
site stays on Vercel until the launch version moves to Netlify.

Every item is built mobile first: the phone layout is done and checked
before the desktop one.

## 1. Calculator

Status (owner, 2026-12-17): ready.

## 2. Home

Status (owner, 2026-12-17): ready.

- site header: done 2026-12-11 (`docs/pages/header/`)
- home redesign: done 2026-12-13 (`docs/pages/home/`)

## 3. Services

Status (owner, 2026-12-17): ready.

- service pages: done 2026-12-15
  (`docs/superpowers/specs/2026-12-14-service-pages-design.md`)

## 4. Projects

Status (owner, 2026-12-17): the only page not ready. A short Sonnet spec
session first.

- mobile first
- review and settings
- owner's photos (AVIF undecided)
- molecule import exceptions (C2-1)

## 5. About-us

Status (owner, 2026-12-17): ready.

## 6. Contacts

Status (owner, 2026-12-17): ready.

## 7. SEO, GEO and local search

- done 2026-12-17 (`docs/superpowers/plans/2026-12-17-seo-basics.md`,
  `ADR-0041`): Bulgarian URLs without redirects, metadata and Open Graph,
  LocalBusiness JSON-LD, sitemap, robots, `llms.txt`
- mobile first
- owner: exact business name, service towns and radius
- owner: Google Business Profile (hide address, service area Varna), Facebook
  page

## 8. Domain and email

- mail on the domain
- switch contact email

## 9. Launch

- copy of every page
- mobile check, every page
- merge to main
- deploy to Netlify, move the domain
- set contact email (hosting)
- privacy policy: storage, mail
- real reviews (owner)
- process photo (owner)
- Search Console, Business Profile

## After launch: site-wide

- replace images
- typography and fonts

## Later (parked)

Each gets a spec and a plan of its own before work starts.

- Interactive price catalog: pages or filters by category.
- `PageHero`, header and footer as separate components.
- `DESIGN-SYSTEM.md` improvements and a plan for site-wide visual changes.
- Whether the price list shows the tariff date and the VAT status.
- Renaming catalog titles after the owner has tested the calculator.
- Copilot or Bugbot as an extra pull request reviewer (optional, not a gate).
