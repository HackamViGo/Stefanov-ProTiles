---
kind: runbook
id: update-contact-info
title: "Update the contact info"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Update the contact info

The phone and email are env vars. They are read on the server per request
(`src/logic/shared/readPublicContact.ts`). No rebuild of content is needed for
the read, but the deploy env must be set.

## Steps

1. Set `NEXT_PUBLIC_CONTACT_PHONE` and `NEXT_PUBLIC_CONTACT_EMAIL` in the env of
   the environment you change (local `.env.local`, or Vercel project settings).
2. The phone must be a valid Bulgarian number. An invalid one throws when the
   masked phone is formatted (`src/contracts/contacts/contactChannels.ts:72-78`).
3. Check the contacts page and the calculator handoff on the running site.

## Not contact info

- The site's copy in `content/contacts/contacts.json` is Bulgarian site text. Edit
  it through the owner's content process.
