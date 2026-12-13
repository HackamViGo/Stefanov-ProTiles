# Organism

A full self-contained block on the page. Built from molecules and atoms. May have UI state.

## What it is

- Header, footer, hero, inquiry form, services grid, price catalog, CTA banner.
- May remember form input, open menu, and similar.
- Client behavior (`localStorage`, submit, pathname→active) goes in `src/ui/hooks/`; the organism renders.
- Data comes from above (page → template → organism). Does not load JSON/API on its own.
- Group by **where it is used**: `organisms/{home,services,projects,pricing,contacts,calculator,site,shared}/` (match route or sitewide role).

## Examples

`SiteHeader`, `SiteFooter`, `Hero`, `InquiryForm`, `ServicesGrid`, `PriceCatalogSection`, `PageHero`, `CtaBanner`, `ProseSection`.

## Test

Could you drop it on another page and it still makes sense? → organism.

Unsure molecule vs organism? Apply the boundary below.

## Molecule / organism boundary

This is the only place it is written down. `molecule.md` only points here.

| If the component…                                                                                                                           | Level    |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| has at most **one** local UI state (open, selected), no submit, validation, or user `fetch`, and is not a full section with its own heading | molecule |
| has submit, validation, or user `fetch` (mutation), not page JSON loading                                                                   | organism |
| is a form with more than one field managed together                                                                                         | organism |
| has more than one independent state                                                                                                         | organism |
| is a full section with its own heading and content                                                                                          | organism |

One field with label and error is a molecule. `ThemeMenu` (button + panel, one “open” state) is a molecule; theme value comes via props from the organism that uses the hook.

## Bans / red flags

| You see                                                      | Means                                                    |
| ------------------------------------------------------------ | -------------------------------------------------------- |
| Name `*PageBody*`                                            | Not an organism — page glue; template assembles directly |
| Reads `fs` / `process.env` / JSON / `content/` for page data | Logic leaked → `src/logic`; mutations → `src/ui/hooks/`  |
| Calls Logic (`src/logic`) itself                             | Broken direction                                         |
| Imports another organism                                     | Forbidden — assemble via template or extract a molecule  |
| Sits in `molecules/` but is a stateful form                  | Wrong level (see boundary above)                         |

## Where

`src/ui/components/organisms/`. `"use client"` only when interactive — as low in the tree as possible. Imports: `ARCHITECTURE.md`. Function limits: `docs/reference/gates.md` section 3.
