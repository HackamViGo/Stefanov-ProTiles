---
kind: standard
id: plan
title: "Plan: what is left"
status: active
created: 2026-12-09
updated: 2026-12-13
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

Until the domain is bought, the site uses a temporary Gmail address that the
owner gives. The address stays out of the repo until then.

Every item is built mobile first: the phone layout is done and checked
before the desktop one.

## 1. Calculator

- mobile first
- visible audit findings
- park SPEC.md

## 2. Home

- mobile first
- other gaps (audit)
- real reviews (owner)
- process photo (owner)
- site header: done 2026-12-11 (`SPEC.md` section 13)
- home redesign: done 2026-12-13 (`SPEC.md` section 14)

## 3. Services

- mobile first
- mobile version
- desktop small fixes

## 4. Projects

- mobile first
- review and settings
- owner's photos (AVIF undecided)

## 5. About-us

- mobile first
- build the page

## 6. Contacts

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

- pick and buy domain
- mail on the domain
- form to new mail
- site stays `noindex`

## 9. Launch

- copy of every page
- mobile check, every page
- merge to main
- domain to Vercel
- remove `noindex`
- Search Console, Business Profile

## After launch: site-wide

- replace images
- typography and fonts
