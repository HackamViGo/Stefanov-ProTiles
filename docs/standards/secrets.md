---
kind: standard
id: secrets
title: "Secrets and personal data"
status: draft
created: 2026-11-04
updated: 2026-11-10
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

Personal data from the inquiry (name, phone, email, address) and mail access live in Logic (`src/logic/contacts/`; pre-migration: `src/site/inquiry/`). UI does not read them.

The inquiry form is not public until `/privacy-policy` exists and the form has a consent checkbox for that policy. The page route is already in `TREE.md`. The form itself is still undescribed.
