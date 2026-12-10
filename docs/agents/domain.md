# Domain Docs

How the engineering skills should consume this repo's domain documentation when
exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root — internal product dictionary (look here
  first when a term is unclear).
- **`GLOSSARY-MAP.md`** at the repo root — jargon → exact symbol / path /
  function.
- **`docs/adrs/`**: every ADR at the top level is active; deprecated ones live
  under [`docs/adrs/archive/`](../adrs/archive/). List the folder rather than
  trusting a list here. Layer and product rules:
  [ARCHITECTURE.md](../../ARCHITECTURE.md).
- **Rule IDs**: `SPEC.md` (calculator) and `docs/reference/<page>-spec.md`.
  Issues and tests cite these IDs; a behaviour without one needs a new rule.

## File structure

```text
/
├── GLOSSARY.md                ← internal dictionary (product language)
├── GLOSSARY-MAP.md            ← jargon → code symbols
├── SPEC.md                    ← calculator rules by ID
├── docs/reference/*-spec.md   ← other pages' rules by ID
├── docs/adrs/                 ← active ADRs
│   └── archive/               ← deprecated ADRs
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
