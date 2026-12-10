# Atom

One indivisible UI element. It only knows how it looks. Everything else comes through props.

## What it is

- One building block: button, field, link, icon, container, panel.
- No site content inside (no hardcoded business copy/prices/URLs).
- No lifecycle of its own: no `useState`, `useEffect`, `fetch`, API, or file reads.
- Does not import other components (not molecule/organism/template).
- `Button` does not know about “Book a visit” — it receives `label`.

## Examples

`Button`, `Container`, `SkipLink`, `NavLink` (`active` as a prop), `Panel`.

## Test

One HTML-like element with no site content? → atom.

## Bans / red flags

| You see                                | Means                                     |
| -------------------------------------- | ----------------------------------------- |
| Imports another component              | Not an atom (at least a molecule)         |
| Has `useState` / `useEffect` / `fetch` | Not an atom                               |
| Business copy in `.tsx`                | Data leaked — belongs in `content/*.json` |

## Where

`src/ui/components/atoms/`. Imports: `ARCHITECTURE.md`. Function limits:
`docs/reference/gates.md` section 3.
