# Domain Docs

How the engineering skills should consume this repo's domain documentation when
exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root — internal product dictionary (look here
  first when a term is unclear).
- **`GLOSSARY-MAP.md`** at the repo root — jargon → exact symbol / path /
  function.
- **`docs/adrs/`**: only **active** ADRs apply (today:
  `ADR-0006-knowledge-memory-protocol.md`). Deprecated ADR-0001…0005 live under
  [`docs/adrs/archive/`](../adrs/archive/). Layer and product rules:
  [ARCHITECTURE.md](../../ARCHITECTURE.md). Size caps:
  [eslint-size-limits.md](../standards/eslint-size-limits.md).

## File structure

```text
/
├── GLOSSARY.md                ← internal dictionary (product language)
├── GLOSSARY-MAP.md            ← jargon → code symbols
├── docs/adrs/
│   ├── ADR-0006-….md          ← active (memory protocol)
│   └── archive/               ← deprecated ADR-0001…0005
└── src/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor
proposal, a hypothesis, a test name), use the term as defined in
`GLOSSARY.md`. For the concrete symbol or path, use `GLOSSARY-MAP.md`. Don't
drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either
you're inventing language the project doesn't use (reconsider) or there's a
real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than
silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
