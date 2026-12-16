---
kind: standard
id: plan
title: "Plan: what is left"
status: active
created: 2026-12-09
updated: 2026-12-15
owner: human
---

Launch the site on its own domain with an email on that domain, a contact form
that delivers to it, and search engines and AI agents able to find it. A local
tiling business in Varna and the region, mobile first: a visitor gets an
indicative price, sees the price list and the projects, and contacts the owner.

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

Status (owner, 2026-12-14): ready enough to launch.

- mobile first
- visible audit findings
- park SPEC.md

## 2. Home

Status (owner, 2026-12-14): done.

- mobile first
- other gaps (audit)
- real reviews (owner)
- process photo (owner)
- site header: done 2026-12-11 (`docs/pages/header/`)
- home redesign: done 2026-12-13 (`docs/pages/home/`)

## 3. Services

Status (2026-12-15): built, awaiting the owner's review.

- mobile first
- service pages: built 2026-12-15, awaiting the owner's review (`docs/superpowers/specs/2026-12-14-service-pages-design.md`)

## 4. Projects

Status (owner, 2026-12-14): a short Sonnet spec session first.

- mobile first
- review and settings
- owner's photos (AVIF undecided)
- molecule import exceptions (C2-1)

## 5. About-us

Status (owner, 2026-12-14): a Sonnet spec session first.

- mobile first
- build the page

## 6. Contacts

Status (owner, 2026-12-14): ready enough to launch.

- mobile first
- form to temporary Gmail
- spam protection
- after-send message

## 7. SEO, GEO and local search

- mobile first
- metadata and Open Graph
- LocalBusiness data
- sitemap, robots, `llms.txt`
- service towns, hours
- Bulgarian slug redirects (owner explains)

## 8. Domain and email

- mail on the domain
- form to new mail
- site stays `noindex`

## 9. Launch

- copy of every page
- mobile check, every page
- merge to main
- deploy to Netlify, move the domain
- remove `noindex`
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
- A line in the privacy policy about the data the calculator keeps in the
  browser for 7 days.
- Copilot or Bugbot as an extra pull request reviewer (optional, not a gate).
