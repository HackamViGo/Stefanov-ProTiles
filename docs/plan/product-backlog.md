---
kind: index
id: product-backlog
title: "Product backlog — open work"
status: active
created: 2026-11-10
updated: 2026-11-12
owner: human
related:
  - ../guides/seo-and-analytics.md
  - ../guides/images-and-media.md
  - ../runbooks/deployment.md
  - ../superpowers/plans/2026-11-04-remaining-marketing-routes.md
  - projects-three-layer-gallery.md
  - archive/checklist.md
---

# Product backlog — open work

Carry-over from archived `plan/archive/checklist.md` (**local snapshot, gitignored**). **Only items not yet shipped.** Omitted: resolved decisions, calculator (live at `/calculator`), and inquiry **acceptance gate** (`INQUIRY_WEBHOOK_URL` + honeypot); outbound webhook HTTP is still open work (not nodemailer).

## Product / content

| ID  | Item                                                                                                                               |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 0.5 | Watcher (deferred).                                                                                                                |
| A5  | Price display UX (“hybrid” — fixed / from–to / “from X €/m²” + site-visit note).                                                   |
| A9  | Trust facts copy: years of experience, Germany detail, standards (e.g. DIN 18352), certificates.                                   |
| A1† | Replace placeholder gallery photos in `public/media` with final photography (placeholders remain acceptable per earlier decision). |

† Optional polish, not blocking.

## Hosting / environments

| ID  | Item                                                |
| --- | --------------------------------------------------- |
| D2  | Production domain (Vercel).                         |
| D4  | Dev, preview, and prod environment layout after D2. |
| D6  | Route screenshots in browser when UI is stable.     |

## SEO / analytics

| ID  | Item                                                                                                           |
| --- | -------------------------------------------------------------------------------------------------------------- |
| —   | `sitemap.xml`, `robots.txt`, OG/Twitter, JSON-LD — see [seo-and-analytics.md](../guides/seo-and-analytics.md). |
| C7  | Cookie-less analytics choice and wiring.                                                                       |

## Inquiry / legal (remaining)

| ID  | Item                                                                      |
| --- | ------------------------------------------------------------------------- |
| C4  | Automatic confirmation to the visitor after submit.                       |
| C5  | SMTP/provider decision if moving off webhook-only delivery.               |
| C6  | Request rate limit + Turnstile (honeypot field exists; no Turnstile yet). |
| C8  | Company registration number and registered office in public copy.         |

## People / process

| ID  | Item                               |
| --- | ---------------------------------- |
| E1  | Team.                              |
| E2  | AI tooling roster (editor agents). |
| E3  | Trunk-based workflow adoption.     |
| E4  | Acceptance owner.                  |
| E5  | Deadline.                          |
| E6  | Master plan + staged docs cadence. |
