---
kind: standard
id: tsdoc
title: TSDoc comment standard
status: draft
created: 2026-09-27
updated: 2026-11-06
owner: human
applies_to: ["src/**", "scripts/**", "tests/**"]
related:
  [
    "../schemas/tsdoc-tags.yaml",
    "error-handling.md",
    "../../scripts/check-tsdoc.ts",
  ]
---

# TSDoc comment standard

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
   `@file` comment: one line — the repo-relative path of the document
   this file belongs to, plus a single-purpose intent. That document
   lists this file in `related:`. Every code path in a document's
   `related:` has `@file` back to that document. A one-sided code link
   is a violation. A `related:` entry that points at another document
   stays a document-to-document link and is outside this match.
   `@file` never restates the directory README contract.
2. Every exported function or method carries a summary line plus
   `@param` for each parameter and `@returns` (`@returns` may be omitted
   on `void`/self-evident returns).
3. A function that can throw documents each error type/condition with
   `@throws` — one entry per error.
4. Exported types and classes carry a summary line; members are
   documented individually. Generic parameters get `@typeParam` each.
5. Only tags listed in `tsdoc-tags.yaml` may appear. An unregistered tag
   is a violation.

### Conditional

6. `@deprecated` must name the replacement (`@deprecated Use {@link …}`).
   No replacement pointer = lint error.
7. `@todo` must carry a task/issue reference or owner. A bare `@todo`
   is a violation.
8. `@ts-expect-error` is allowed only in tests that assert a type error,
   and must carry a reason.
9. `@example` — only for non-obvious usage; kept minimal and runnable.
10. `@see` — links to the ADR/contract/doc that explains _why_.
11. `{@link}` is required when code calls a symbol defined in another
    file under `src/**`, `scripts/**`, or `tests/**`: one inline link per
    such symbol. A call inside the same file does not need it. A call into
    `node_modules` does not need it. A `{@link}` to a URL stays allowed
    and is not this requirement. A repeated `{@link}` to the same target
    is an invalid duplicate.

### Optional

12. `@remarks`, `@defaultValue` (properties only, when the default is
    non-obvious), `{@inheritDoc}` — allowed, never required.

### Forbidden (always, everywhere)

13. Hard bans: `@ts-ignore`, `@ts-nocheck`.
14. Visibility tags: `@internal`, `@public`, `@private`, `@protected`.
    Visibility is expressed by file layout, `export`, and TypeScript
    keywords — not tags.
15. Release-stage tags: `@alpha`, `@beta`, `@hidden`. Stage is expressed
    via `status`/ADR, not TSDoc.
16. JSDoc-legacy tags: `@return` (use `@returns`), `@exception` (use
    `@throws`), `@author`, `@since`, `@version`, `@typedef`, `@property`,
    `@constructor` — TypeScript types and `package.json` cover these.

### Writing

17. Summary line first — third person, states intent not mechanics.
18. Document failure modes and side effects, not only the happy path.
19. Never restate the signature in prose.

## Minimum viable documentation

```typescript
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

- `scripts/check-tsdoc.ts` consumes `docs/schemas/tsdoc-tags.yaml` and
  fails on: missing required tags, forbidden tags, unregistered tags,
  `@deprecated`/`@todo`/`@ts-expect-error` without their required content,
  a missing `{@link}` for a call to a symbol in another file, and a
  one-sided `@file` / `related:` code link. A `related:` link between two
  documents is not part of this check.
- Prose quality (rules 17–19) is enforced by review, not tooling.

## Related

- `tsdoc-tags.yaml` — machine-readable tag registry (source of truth
  for the tag allow-list).
- `error-handling.md` — error taxonomy that `@throws` entries document.
