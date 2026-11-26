# Template

Page skeleton. Only arranges organisms (and molecules/atoms when needed). No real copy and no business logic.

## What it is

- Serving plan: “header, hero, 3 sections, footer” — not the actual dishes.
- No `useState`, no hooks, no business conditions, no data formatting.
- Reads like a menu of blocks.

## Examples

`HomePageTemplate`, `ServicesPageTemplate`, `ContactsPageTemplate`, `SiteShellTemplate`.

## Test

Does it look like this?

```tsx
<>
  <PageHero {...} />
  <ServicesGrid {...} />
  <CtaBanner {...} />
</>
```

If it has `.map()`, heavy `if (data.x)`, submit, or state → that work belongs in an organism, not the template.

## Bans / red flags

| You see                          | Means                                           |
| -------------------------------- | ----------------------------------------------- |
| `useState` / `useEffect` / hook  | Not a template                                  |
| Real copy in the file            | Data leaked                                     |
| `if` / `.map()` on business data | Organism work                                   |
| Import from `src/logic`          | Page calls loader; template only receives props |

## Where

`src/ui/components/templates/`. Imports: `ARCHITECTURE.md`. Size:
`docs/standards/eslint-size-limits.md`.
