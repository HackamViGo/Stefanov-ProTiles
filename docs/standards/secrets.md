---
kind: standard
id: secrets
title: "Secrets and personal data"
status: draft
created: 2026-11-04
updated: 2026-11-12
owner: human
applies_to: ["**"]
related:
  - ../../UI-LOGIC-DATA.md
  - ../../TREE.md
  - ../../SECURITY.md
  - ../decisions/ADR-0003-src-layer-architecture.md
  - ../runbooks/setup.md
---

# Secrets and personal data

A secret is not committed and is not written into a document or a UI component.

Personal data from the inquiry (name, phone, email, address) and mail access live in Logic (`src/logic/contacts/`). UI does not read them.

The inquiry form is not public until `/privacy-policy` exists and the form has a consent checkbox for that policy. The page route is already in `TREE.md`. The form itself is still undescribed.

## Environment variables (application)

Copy [`.env.example`](../../.env.example) to **`.env.local`** for development ([setup.md](../runbooks/setup.md)). Never commit real values.

| Variable                    | Classification          | Treat as secret?                  | In client bundle?                             |
| --------------------------- | ----------------------- | --------------------------------- | --------------------------------------------- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact display  | No (business contact)             | Yes — embedded at build time                  |
| `NEXT_PUBLIC_CONTACT_PHONE` | Public contact display  | No (business contact)             | Yes                                           |
| `INQUIRY_WEBHOOK_URL`       | Server-only integration | **Yes** — URL often embeds tokens | No — read only in Logic (`processInquiry.ts`) |

**Missing values:** empty public contact vars hide the corresponding row on `/contacts`. Missing or empty `INQUIRY_WEBHOOK_URL` yields API **503** `not_configured`. When set, the API returns **200** `accepted` after validation (outbound HTTP to the webhook is not implemented yet).

Types for app keys: [`src/env.d.ts`](../../src/env.d.ts). Tooling env (test registry, TSDoc check overrides) lives in [testing.md](testing.md) and is not loaded by the Next.js app.
