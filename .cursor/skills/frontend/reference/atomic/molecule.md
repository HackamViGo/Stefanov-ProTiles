# Molecule

2 to 4 atoms with **one** small job. A small combination, not a whole page block.

## What it is

- Label + field + error; card with image + text + link; logo + name.
- May hold tiny UI state (open/closed), e.g. `ThemeMenu`. Where “tiny” ends: molecule vs organism boundary in `organism.md`.
- No submit + validation + `fetch` in one file — that is an organism (+ hook).
- Uses only atoms (never another molecule).

## Examples

`SectionHeading`, `ServiceCard`, `ContactDetails`, `BrandLockup`, `ThemeMenu`, `EmptyState`.

## Test

Can you describe it in one sentence **without “and”**? (“Shows a service card.”) → molecule.

Fails the test or crosses the boundary in `organism.md` → organism.

## Bans / red flags

| You see                            | Means                                           |
| ---------------------------------- | ----------------------------------------------- |
| Submit, validation, user `fetch`   | Organism + hook in `src/ui/hooks/` (mutation)   |
| Imports organism/template/site     | Wrong direction                                 |
| >5 props / variants before 3rd use | Premature “universal” component — rule of three |

## Where

`src/ui/components/molecules/`. Imports: `ARCHITECTURE.md`. Function limits:
`docs/reference/gates.md` section 3.
