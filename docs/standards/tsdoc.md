---
kind: standard
id: tsdoc
title: TSDoc comment standard
status: draft
created: 2026-09-27
updated: 2026-11-04
owner: builder
applies_to: ["src/**", "scripts/**", "tests/**"]
related:
  [
    "../schemas/tsdoc-tags.yaml",
    "engineering.md",
    "error-handling.md",
    "../decisions/ADR-0021-documentation-system.md",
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

### Custom tags

17. `@platform`, `@sideEffect` are allowed but only after they are
    declared in `tsdoc.json` (custom-tag declaration). Undeclared
    custom tags are violations. `@sideEffect` carries a one-line
    description of the effect; the Content_OS spelling `@sideEffects`
    is forbidden. (`@group`/`@category` were considered and dropped —
    zero usage in either reference project.)

### Writing

18. Summary line first — third person, states intent not mechanics.
19. Document failure modes and side effects, not only the happy path.
20. Never restate the signature in prose.

## Minimum viable documentation

```typescript
/** Launches Chrome with the given platform config and returns the process. */
export async function launchChrome(config: PlatformConfig): Promise<ChromeProcess> { ... }
```

## Full example

````typescript
/**
 * Downloads the last generated image from the page.
 *
 * @remarks
 * Clicks the last download button matching the platform's selector.
 * Retries up to 3 times with hover-before-click to handle platforms
 * that hide download buttons until hover.
 *
 * @param page - Connected Playwright page.
 * @param savedPath - Absolute path where the image will be saved.
 * @param selector - CSS selector for the download button.
 * @returns `true` if download succeeded, `false` if all retries failed.
 * @throws {TimeoutError} If the download button never becomes visible.
 *
 * @example
 * ```ts
 * const ok = await downloadImage(page, "/output/gemini/name/01.png", SELECTOR);
 * if (!ok) logger.warn("Download failed — image generated but not saved");
 * ```
 *
 * @sideEffect Writes the image file and clicks DOM buttons.
 * @platform gemini,qwen,grok,arena
 */
````

## Enforcement

- `scripts/check-tsdoc.ts` consumes `docs/schemas/tsdoc-tags.yaml` and
  fails the verify gate (ADR-0021) on: missing required tags, forbidden
  tags, unregistered tags, `@deprecated`/`@todo`/`@ts-expect-error`
  without their required content, a missing `{@link}` for a call to a
  symbol in another file, and a one-sided `@file` / `related:` code
  link. A `related:` link between two documents is not part of this
  check.
- Prose quality (rules 18–20) is enforced by review, not tooling.

## Related

- `tsdoc-tags.yaml` — machine-readable tag registry (source of truth
  for the tag allow-list).
- `engineering.md` — strict-TypeScript norms behind the hard bans.
- `error-handling.md` — error taxonomy that `@throws` entries document.
