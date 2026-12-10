---
kind: standard
id: secrets
title: "Secrets and personal data"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
applies_to: ["**"]
related:
  - ../../ARCHITECTURE.md
  - ../../SECURITY.md
  - ../runbooks/setup.md
---

## Secrets and personal data

A secret is not committed and is not written into a document or a UI component.

Personal data from the inquiry (name, phone, email, address) and mail access
live in Logic (`src/logic/contacts/`). UI does not read them.

The inquiry form on `/contacts` requires a consent checkbox; link copy to
`/privacy-policy` is still an owner copy task. PII is processed only in Logic
(`processInquiry`, webhook delivery); UI does not read env secrets.

## Environment variables (application)

Copy [`.env.example`](../../.env.example) to **`.env.local`** for development
([setup.md](../runbooks/setup.md)). Never commit real values.

| Variable                    | Classification         | Treat as secret?      | In client bundle?            |
| --------------------------- | ---------------------- | --------------------- | ---------------------------- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact display | No (business contact) | Yes — embedded at build time |
| `NEXT_PUBLIC_CONTACT_PHONE` | Public contact display | No (business contact) | Yes                          |

**Missing values:** empty public contact vars hide the corresponding channel on
`/contacts`. The Hook form in step 3 does not read webhook env vars.

Types for app keys: [`src/env.d.ts`](../../src/env.d.ts). Tooling env (test
registry, TSDoc check overrides) lives in [testing.md](testing.md) and is not
loaded by the Next.js app.
