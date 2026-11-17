---
kind: standard
id: tsdoc
title: TSDoc comment standard
status: active
created: 2026-09-27
updated: 2026-11-15
owner: human
applies_to: ["src/**", "scripts/**", "tests/**"]
related:
  - "../schemas/tsdoc-tags.yaml"
  - "error-handling.md"
  - "../../UI-LOGIC-DATA.md"
  - "../../DESIGN-SYSTEM.md"
---

## TSDoc comment standard

## Purpose

How code is documented with TSDoc comments: which tags exist, which are
required, which are forbidden, and what a conforming comment looks like.
The machine-readable form of this standard is
[tsdoc-tags.yaml](../schemas/tsdoc-tags.yaml) — it is the allow-list that
`check-tsdoc` validates against. If this file and the registry disagree,
the registry wins and this file is updated.

## Rules

### Required

1. Every file under `src/**`, `scripts/**`, and `tests/**` opens with a
   `@file` tag on **one line**: a third-person summary of what this file
   is for (intent, not a path list). Do not prefix with a `.md` document
   path — that link belongs in frontmatter `related:` on docs, not in
   `@file`.
2. Every exported function or method carries a summary line plus
   `@param` for each parameter and `@returns` (`@returns` may be omitted
   on `void`/self-evident returns such as `ReactElement` or Next.js
   `Metadata`).
3. A function that can throw documents each error type/condition with
   `@throws` — one entry per error.
4. Exported types and classes carry a summary line; members are
   documented individually. Generic parameters get `@typeParam` each.
5. Only tags listed in `tsdoc-tags.yaml` may appear. An unregistered tag
   is a violation.

### Conditional

1. `@deprecated` must name the replacement. An empty `@deprecated` is a
   violation.
2. `@todo` must carry a task/issue reference or owner. A bare `@todo`
   is a violation.
3. `@ts-expect-error` is allowed only in tests that assert a type error,
   and must carry a reason.
4. `@example` — only for non-obvious usage; kept minimal and runnable.
5. `@see` — links to the ADR/contract/doc that explains _why_.

### Optional

1. `{@link}` — inline reference when useful; never required by the gate.
2. `@remarks`, `@defaultValue` (properties only, when the default is
   non-obvious), `{@inheritDoc}` — allowed, never required.

### Forbidden (always, everywhere)

1. Hard bans: `@ts-ignore`, `@ts-nocheck`.
2. Visibility tags: `@internal`, `@public`, `@private`, `@protected`.
   Visibility is expressed by file layout, `export`, and TypeScript
   keywords — not tags.
3. Release-stage tags: `@alpha`, `@beta`, `@hidden`. Stage is expressed
   via `status`/ADR, not TSDoc.
4. JSDoc-legacy tags: `@return` (use `@returns`), `@exception` (use
   `@throws`), `@author`, `@since`, `@version`, `@typedef`, `@property`,
   `@constructor` — TypeScript types and `package.json` cover these.

### Writing

1. Summary line first — third person, states intent not mechanics.
2. Document failure modes and side effects, not only the happy path.
3. Never restate the signature in prose.
4. `@param` / property summaries name domain meaning (field role, units,
   validation); never placeholder phrases like “The props” or “The payload”.

## Minimum viable documentation

```typescript
/** @file Loads the price list view model from content JSON. */

/** Loads the price list view model from content JSON. */
export async function loadPriceListPage(): Promise<PriceListPageViewModel> { ... }
```

## Full example

````typescript
/**
 * Validates an inquiry payload and sends email when configured.
 *
 * @param payload - Raw form fields from the API route.
 * @returns Outcome with field errors or success flag.
 * @throws {InquiryValidationError} When required fields fail schema rules.
 *
 * @example
 * ```ts
 * const result = await processInquiry(payload);
 * if (!result.ok) return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });
 * ```
 */
````

## Enforcement

Machine checks implement rules **1–16** and **20** via
[tsdoc-tags.yaml](../schemas/tsdoc-tags.yaml) (`writing_rules` block). Human
review covers rules **17–19** (prose quality — third-person summary intent,
failure modes/side effects, no signature restatement — **not** machine-checked
by regex).

`scripts/check-tsdoc.ts` reads the registry and **exits non-zero** on:

| Rule area                 | What fails                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| 1, `required_scope_rules` | Missing/invalid `@file`; one-sided `related:` between `.md` documents                            |
| 2                         | Exported callables without summary, `@param`, or `@returns` (except void / self-evident returns) |
| 3                         | Callable with `throw` in body but no `@throws`                                                   |
| 4                         | Exported type/class/enum without summary; missing `@typeParam`; undocument members               |
| 5                         | Tag not listed in the registry                                                                   |
| 6–8, 10                   | Empty `@deprecated`; bare `@todo`; bad `@ts-expect-error`; empty `@see`                          |
| 13–16                     | Forbidden tags (`@ts-ignore`, visibility tags, release tags, JSDoc-legacy tags)                  |
| `duplicate_rules`         | Duplicate `@file`, `@returns`, `@param`, `@typeParam`, `@throws`                                 |
| `writing_rules` (rule 20) | Placeholder `@param props` / `@returns The … atom\|molecule\|organism` (see YAML `id` fields)    |

Run: `pnpm run check:tsdoc` (also part of `lint:gate`). **Exit code 1** on any
failure; no warning mode.

## Related

- `tsdoc-tags.yaml` — machine-readable tag registry (source of truth
  for the tag allow-list).
- `error-handling.md` — error taxonomy that `@throws` entries document.
